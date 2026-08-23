import type { Server as HttpServer } from 'node:http';
import cookie from 'cookie';
import { Server, type Socket } from 'socket.io';

import { env } from '../config/env';
import { logger } from '../lib/logger';
import { authRepository } from '../modules/auth/auth.repository';
import { conversationsService } from '../modules/conversations/conversations.service';
import {
  conversationIdSchema,
  markReadSchema,
  sendMessageSchema,
  typingSchema,
} from '../modules/conversations/conversations.schemas';
import { AppError, unauthorized } from '../utils/errors';
import { verifyAccessToken } from '../utils/tokens';
import { conversationRoom, setRealtimeServer, userRoom } from './bridge';

type AuthenticatedSocket = Socket & {
  data: {
    user: Express.AuthUser;
    joinedConversations?: Set<string>;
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

const asRecord = (payload: unknown) =>
  typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : {};

const validationError = (details: unknown) =>
  new AppError(422, 'Invalid realtime payload.', 'VALIDATION_ERROR', details);

const parseConversationIdPayload = (payload: unknown) => {
  const record = asRecord(payload);
  const result = conversationIdSchema.safeParse({
    params: {
      id: record.conversationId,
    },
  });

  if (!result.success) {
    throw validationError(result.error.flatten());
  }

  return result.data.params.id;
};

const parseMessagePayload = (payload: unknown) => {
  const record = asRecord(payload);
  const result = sendMessageSchema.safeParse({
    params: {
      id: record.conversationId,
    },
    body: {
      text: record.text,
      attachments: record.attachments ?? [],
    },
  });

  if (!result.success) {
    throw validationError(result.error.flatten());
  }

  return {
    conversationId: result.data.params.id,
    body: result.data.body,
  };
};

const parseReadPayload = (payload: unknown) => {
  const record = asRecord(payload);
  const result = markReadSchema.safeParse({
    params: {
      id: record.conversationId,
    },
    body: {
      messageId: record.messageId,
    },
  });

  if (!result.success) {
    throw validationError(result.error.flatten());
  }

  return {
    conversationId: result.data.params.id,
    messageId: result.data.body.messageId,
  };
};

const parseTypingPayload = (payload: unknown, isTyping: boolean) => {
  const record = asRecord(payload);
  const result = typingSchema.safeParse({
    params: {
      id: record.conversationId,
    },
    body: {
      isTyping,
    },
  });

  if (!result.success) {
    throw validationError(result.error.flatten());
  }

  return result.data.params.id;
};

const ensureJoinedConversation = async (socket: AuthenticatedSocket, conversationId: string) => {
  socket.data.joinedConversations ??= new Set<string>();
  if (socket.data.joinedConversations.has(conversationId)) {
    return;
  }

  await conversationsService.getMessages(conversationId, socket.data.user.id, undefined, 1);
  socket.join(conversationRoom(conversationId));
  socket.data.joinedConversations.add(conversationId);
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

    socket.on('conversation:join', async (payload: unknown, ack) => {
      try {
        const conversationId = parseConversationIdPayload(payload);
        await ensureJoinedConversation(authed, conversationId);
        await conversationsService.markReadOnJoin(conversationId, user.id);
        ack?.({ ok: true });
      } catch (error) {
        ack?.({ ok: false, error: error instanceof Error ? error.message : 'Unable to join conversation.' });
      }
    });

    socket.on('conversation:leave', (payload: unknown) => {
      try {
        const conversationId = parseConversationIdPayload(payload);
        socket.leave(conversationRoom(conversationId));
        authed.data.joinedConversations?.delete(conversationId);
      } catch (error) {
        logger.warn(
          { error, socketId: socket.id, userId: user.id },
          'Rejected realtime leave payload'
        );
      }
    });

    socket.on(
      'message:send',
      async (payload: unknown, ack) => {
        try {
          const parsed = parseMessagePayload(payload);
          const result = await conversationsService.sendMessage(parsed.conversationId, user.id, parsed.body);

          ack?.({ ok: true, message: result.message });
        } catch (error) {
          ack?.({ ok: false, error: error instanceof Error ? error.message : 'Message failed.' });
        }
      }
    );

    socket.on(
      'message:read',
      async (payload: unknown, ack) => {
        try {
          const parsed = parseReadPayload(payload);
          await conversationsService.markRead(parsed.conversationId, user.id, parsed.messageId);
          ack?.({ ok: true });
        } catch (error) {
          ack?.({ ok: false, error: error instanceof Error ? error.message : 'Read receipt failed.' });
        }
      }
    );

    const emitTyping = async (payload: unknown, isTyping: boolean) => {
      try {
        const conversationId = parseTypingPayload(payload, isTyping);
        await ensureJoinedConversation(authed, conversationId);
        socket.to(conversationRoom(conversationId)).emit('typing:update', {
          conversationId,
          userId: user.id,
          fullName: user.fullName,
          isTyping,
        });
      } catch (error) {
        logger.warn(
          { error, socketId: socket.id, userId: user.id },
          'Rejected realtime typing payload'
        );
      }
    };

    socket.on('typing:start', (payload: unknown) => {
      void emitTyping(payload, true);
    });

    socket.on('typing:stop', (payload: unknown) => {
      void emitTyping(payload, false);
    });

    socket.on('disconnect', (reason) => {
      logger.info({ socketId: socket.id, userId: user.id, reason }, 'Socket disconnected');
    });
  });

  return io;
};
