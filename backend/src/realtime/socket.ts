import type { Server as HttpServer } from 'node:http';
import cookie from 'cookie';
import { Server, type Socket } from 'socket.io';

import { env } from '../config/env';
import { logger } from '../lib/logger';
import { authRepository } from '../modules/auth/auth.repository';
import { conversationsService } from '../modules/conversations/conversations.service';
import type { SendMessageInput } from '../modules/conversations/conversations.schemas';
import { unauthorized } from '../utils/errors';
import { verifyAccessToken } from '../utils/tokens';
import { conversationRoom, setRealtimeServer, userRoom } from './bridge';

type AuthenticatedSocket = Socket & {
  data: {
    user: Express.AuthUser;
  };
};

const bearerToken = (header?: string) => {
  if (!header?.startsWith('Bearer ')) {
    return undefined;
  }

  return header.slice('Bearer '.length);
};

const tokenFromSocket = (socket: Socket) => {
  const cookies = cookie.parse(socket.handshake.headers.cookie ?? '');
  const authToken = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : undefined;
  const headerToken = bearerToken(socket.handshake.headers.authorization);
  return cookies.accessToken ?? authToken ?? headerToken;
};

export const attachRealtimeServer = (server: HttpServer) => {
  const io = new Server(server, {
    cors: {
      origin: env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()),
      credentials: true,
    },
  });

  setRealtimeServer(io);

  io.use(async (socket, next) => {
    try {
      const token = tokenFromSocket(socket);
      if (!token) {
        throw unauthorized();
      }

      const payload = verifyAccessToken(token);
      const user = await authRepository.findUserById(payload.sub);

      if (!user || user.status !== 'ACTIVE') {
        throw unauthorized('Your account is not active.');
      }

      socket.data.user = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      };
      next();
    } catch (error) {
      next(error as Error);
    }
  });

  io.on('connection', (socket: Socket) => {
    const authed = socket as AuthenticatedSocket;
    const { user } = authed.data;

    socket.join(userRoom(user.id));
    logger.info({ socketId: socket.id, userId: user.id }, 'Socket connected');

    socket.on('conversation:join', async ({ conversationId }: { conversationId: string }, ack) => {
      try {
        await conversationsService.getMessages(conversationId, user.id, undefined, 1);
        socket.join(conversationRoom(conversationId));
        ack?.({ ok: true });
      } catch (error) {
        ack?.({ ok: false, error: error instanceof Error ? error.message : 'Unable to join conversation.' });
      }
    });

    socket.on('conversation:leave', ({ conversationId }: { conversationId: string }) => {
      socket.leave(conversationRoom(conversationId));
    });

    socket.on(
      'message:send',
      async (
        payload: { conversationId: string; text?: string; attachments?: SendMessageInput['attachments'] },
        ack
      ) => {
        try {
          const result = await conversationsService.sendMessage(payload.conversationId, user.id, {
            text: payload.text,
            attachments: payload.attachments ?? [],
          });

          ack?.({ ok: true, message: result.message });
        } catch (error) {
          ack?.({ ok: false, error: error instanceof Error ? error.message : 'Message failed.' });
        }
      }
    );

    socket.on(
      'message:read',
      async ({ conversationId, messageId }: { conversationId: string; messageId?: string }, ack) => {
        try {
          await conversationsService.markRead(conversationId, user.id, messageId);
          ack?.({ ok: true });
        } catch (error) {
          ack?.({ ok: false, error: error instanceof Error ? error.message : 'Read receipt failed.' });
        }
      }
    );

    socket.on('typing:start', ({ conversationId }: { conversationId: string }) => {
      socket.to(conversationRoom(conversationId)).emit('typing:update', {
        conversationId,
        userId: user.id,
        fullName: user.fullName,
        isTyping: true,
      });
    });

    socket.on('typing:stop', ({ conversationId }: { conversationId: string }) => {
      socket.to(conversationRoom(conversationId)).emit('typing:update', {
        conversationId,
        userId: user.id,
        fullName: user.fullName,
        isTyping: false,
      });
    });

    socket.on('disconnect', (reason) => {
      logger.info({ socketId: socket.id, userId: user.id, reason }, 'Socket disconnected');
    });
  });

  return io;
};
