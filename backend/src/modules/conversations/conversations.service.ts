import { UserModel } from '../../models/user.model';
import { emitConversationEvent, emitToUser } from '../../realtime/bridge';
import { logger } from '../../lib/logger';
import { AppError, forbidden, notFound } from '../../utils/errors';
import { serializeDocument } from '../../utils/serialize';
import { toPublicUser } from '../../utils/users';
import { notificationsService } from '../notifications/notifications.service';
import { conversationsRepository } from './conversations.repository';
import type { SendMessageInput } from './conversations.schemas';

type CreateConversationInput = {
  participantId: string;
  rideId?: string;
  bookingId?: string;
  type: 'RIDE' | 'ADMIN' | 'DIRECT';
};

type NormalizedParticipant = {
  user: ReturnType<typeof toPublicUser>;
  lastReadAt: Date | null;
  lastReadMessageId: string | null;
  isArchived: boolean;
};

const publicMessage = (message: any, conversation: any) => {
  const plain = serializeDocument<any>(message);
  const participantIds = (conversation?.participants ?? []).map((participant: any) =>
    String(participant.userId?._id ?? participant.userId)
  );
  const senderId = normalizeUserId(plain.senderId);
  const receiverId = normalizeUserId(
    plain.receiverId ?? participantIds.find((participantId: string) => participantId !== senderId)
  );

  return {
    id: plain.id,
    chatId: plain.conversationId,
    conversationId: plain.conversationId,
    senderId,
    receiverId,
    text: plain.text ?? '',
    attachments: plain.attachments ?? [],
    status: String(plain.status).toLowerCase(),
    readAt: plain.readAt ? new Date(plain.readAt).toISOString() : null,
    sentAt: plain.createdAt instanceof Date ? plain.createdAt.toISOString() : plain.createdAt,
  };
};

const normalizeParticipant = (participant: any): NormalizedParticipant => ({
  user: toPublicUser(participant.userId),
  lastReadAt: participant.lastReadAt ?? null,
  lastReadMessageId: participant.lastReadMessageId ?? null,
  isArchived: participant.isArchived ?? false,
});

const normalizeLinkedId = (value: unknown) => {
  if (!value || typeof value !== 'object') {
    return value ?? null;
  }

  const linkedId = (value as { id?: string; _id?: string }).id ?? (value as { id?: string; _id?: string })._id;
  return linkedId ? String(linkedId) : null;
};

const normalizeUserId = (value: unknown) => {
  if (!value || typeof value !== 'object') {
    return value ? String(value) : null;
  }

  const linkedId = (value as { id?: string; _id?: string }).id ?? (value as { id?: string; _id?: string })._id;
  return linkedId ? String(linkedId) : null;
};

const inboxPayloadFor = async (userId: string) => {
  const conversations = await conversationsService.list(userId);
  const unreadTotal = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);

  return {
    unreadTotal,
    conversations: conversations.map((conversation) => ({
      conversationId: conversation.id,
      unreadCount: conversation.unreadCount,
    })),
  };
};

const emitInboxCounts = async (userId: string) => {
  try {
    emitToUser(userId, 'inbox:unread-counts', await inboxPayloadFor(userId));
  } catch (error) {
    logger.warn({ error, userId }, 'Unable to emit inbox unread counts');
  }
};

const buildThreadKey = (
  type: CreateConversationInput['type'],
  firstUserId: string,
  secondUserId: string,
  rideId?: string,
  bookingId?: string
) => {
  const participants = [firstUserId, secondUserId].sort().join(':');
  return [type, participants, rideId ?? '', bookingId ?? ''].join('|');
};

const ensureConversation = async (conversationId: string, userId: string) => {
  const conversation = await conversationsRepository.findForUser(conversationId, userId);
  if (!conversation) {
    throw notFound('Conversation not found.');
  }

  return conversation;
};

export const conversationsService = {
  list: async (userId: string) => {
    const conversations = await conversationsRepository.listForUser(userId);

    const rows = await Promise.all(
      conversations.map(async (conversation) => {
        const serialized: any = serializeDocument(conversation as any);
        const participants = ((serialized.participants ?? []) as any[]).map(normalizeParticipant);
        const currentParticipant = participants.find((participant: NormalizedParticipant) => participant.user?.id === userId);
        const lastMessageDoc = await conversationsRepository.lastMessage(serialized.id);
        const lastMessage = lastMessageDoc ? publicMessage(lastMessageDoc, conversation) : null;
        const unreadCount = await conversationsRepository.unreadCount(
          serialized.id,
          userId,
          currentParticipant?.lastReadAt ?? null
        );
        const participant = participants.find(
          (participant: NormalizedParticipant) => participant.user?.id !== userId
        )?.user ?? null;

        return {
          id: serialized.id,
          type: String(serialized.type).toLowerCase(),
          rideId: normalizeLinkedId(serialized.rideId),
          bookingId: normalizeLinkedId(serialized.bookingId),
          participant,
          participants,
          lastMessage,
          unreadCount,
          updatedAt: serialized.updatedAt instanceof Date ? serialized.updatedAt.toISOString() : serialized.updatedAt,
        };
      })
    );

    return rows.filter((conversation) => conversation.participant);
  },

  start: async (userId: string, payload: CreateConversationInput) => {
    if (userId === payload.participantId) {
      throw new AppError(422, 'Cannot start a conversation with yourself.', 'INVALID_PARTICIPANT');
    }

    const participant = (await UserModel.findById(payload.participantId)) as any;
    if (!participant || participant.status !== 'ACTIVE') {
      throw notFound('Participant not found.');
    }

    if (payload.type === 'ADMIN') {
      const currentUser = (await UserModel.findById(userId)) as any;
      if (currentUser?.role !== 'ADMIN' && participant.role !== 'ADMIN') {
        throw forbidden('Admin conversations require an admin participant.');
      }
    }

    const threadKey = buildThreadKey(payload.type, userId, payload.participantId, payload.rideId, payload.bookingId);
    const existing = await conversationsRepository.findExisting(threadKey);
    if (existing) {
      return existing;
    }

    const conversation = await conversationsRepository.create({
      type: payload.type,
      threadKey,
      rideId: payload.rideId,
      bookingId: payload.bookingId,
      participants: [
        { userId },
        { userId: payload.participantId },
      ],
      lastMessageAt: new Date(),
    });

    await Promise.all([emitInboxCounts(userId), emitInboxCounts(payload.participantId)]);

    return conversation;
  },

  getMessages: async (conversationId: string, userId: string, cursor?: string, take = 50) => {
    const conversation = await ensureConversation(conversationId, userId);
    const messages = await conversationsRepository.listMessages(conversationId, cursor, take);
    return messages.reverse().map((message) => publicMessage(message, conversation));
  },

  sendMessage: async (conversationId: string, senderId: string, payload: SendMessageInput) => {
    const conversation = await ensureConversation(conversationId, senderId);
    const participantDocs: any[] = Array.isArray((conversation as any).participants)
      ? (conversation as any).participants
      : [];
    const recipientIds: string[] = participantDocs
      .map((participant: any) => String(participant.userId?._id ?? participant.userId))
      .filter((participantId: string) => participantId !== senderId);

    for (const recipientId of recipientIds) {
      const blocked = await conversationsRepository.isBlocked(senderId, recipientId);
      if (blocked) {
        throw forbidden('Messages are blocked between these users.');
      }
    }

    const message = await conversationsRepository.createMessage(
      conversationId,
      senderId,
      {
        text: payload.text,
        attachments: payload.attachments,
        receiverId: recipientIds[0],
      },
      recipientIds
    );

    const responseMessage = publicMessage(message, conversation);

    const notifications = await Promise.all(
      recipientIds.map((recipientId) =>
        notificationsService.create({
          userId: recipientId,
          actorId: senderId,
          title: 'New message',
          body: payload.text || 'Sent an attachment',
          type: 'MESSAGE',
          data: {
            conversationId,
            messageId: responseMessage.id,
          },
        })
      )
    );

    emitConversationEvent(conversationId, [senderId, ...recipientIds], 'message:new', {
      conversationId,
      message: responseMessage,
    });
    await Promise.all([emitInboxCounts(senderId), ...recipientIds.map((recipientId) => emitInboxCounts(recipientId))]);

    return { message: responseMessage, notifications };
  },

  markRead: async (conversationId: string, userId: string, messageId?: string) => {
    const conversation = await ensureConversation(conversationId, userId);
    const latestMessage = await conversationsRepository.markRead(conversationId, userId, messageId);
    const responseMessage = latestMessage ? publicMessage(latestMessage, conversation) : undefined;
    const participantDocs: any[] = Array.isArray((conversation as any).participants)
      ? (conversation as any).participants
      : [];
    const participantIds: string[] = participantDocs
      .map((participant: any) => String(participant.userId?._id ?? participant.userId))
      .filter((participantId: string) => participantId !== userId);
    const readAt = new Date().toISOString();

    emitConversationEvent(conversationId, [userId, ...participantIds], 'message:read', {
      conversationId,
      messageId: responseMessage?.id ?? messageId,
      readerId: userId,
      readAt,
    });
    await emitInboxCounts(userId);

    return responseMessage
      ? {
          ...responseMessage,
          status: 'read',
          readAt,
        }
      : null;
  },

  markReadOnJoin: async (conversationId: string, userId: string) => {
    const conversation = await ensureConversation(conversationId, userId);
    const participantDocs: any[] = Array.isArray((conversation as any).participants)
      ? (conversation as any).participants
      : [];
    const currentParticipant = participantDocs.find(
      (participant: any) => String(participant.userId?._id ?? participant.userId) === userId
    );
    const unreadCount = await conversationsRepository.unreadCount(
      conversationId,
      userId,
      currentParticipant?.lastReadAt ?? null
    );

    if (unreadCount <= 0) {
      return null;
    }

    return conversationsService.markRead(conversationId, userId);
  },

  blockUser: async (conversationId: string, blockerId: string, blockedId: string, reason?: string) => {
    const conversation = await ensureConversation(conversationId, blockerId);
    const participantDocs: any[] = Array.isArray((conversation as any).participants)
      ? (conversation as any).participants
      : [];
    const isParticipant = participantDocs.some(
      (participant: any) => String(participant.userId?._id ?? participant.userId) === blockedId
    );
    if (!isParticipant) {
      throw forbidden('You can only block a participant in this conversation.');
    }

    return conversationsRepository.blockUser(blockerId, blockedId, reason);
  },

  unblockUser: async (conversationId: string, blockerId: string, blockedId: string) => {
    const conversation = await ensureConversation(conversationId, blockerId);
    const participantDocs: any[] = Array.isArray((conversation as any).participants)
      ? (conversation as any).participants
      : [];
    const isParticipant = participantDocs.some(
      (participant: any) => String(participant.userId?._id ?? participant.userId) === blockedId
    );
    if (!isParticipant) {
      throw forbidden('You can only unblock a participant in this conversation.');
    }

    const block = await conversationsRepository.unblockUser(blockerId, blockedId);
    return {
      unblocked: Boolean(block),
      blockedId,
    };
  },

  reportUser: async (
    conversationId: string,
    reporterId: string,
    payload: {
      reportedUserId: string;
      messageId?: string;
      rideId?: string;
      reason: string;
      details?: string;
    }
  ) => {
    const conversation = await ensureConversation(conversationId, reporterId);
    const participantDocs: any[] = Array.isArray((conversation as any).participants)
      ? (conversation as any).participants
      : [];
    const isParticipant = participantDocs.some(
      (participant: any) => String(participant.userId?._id ?? participant.userId) === payload.reportedUserId
    );
    if (!isParticipant) {
      throw forbidden('You can only report a participant in this conversation.');
    }

    return conversationsRepository.createReport({
      reporterId,
      reportedUserId: payload.reportedUserId,
      messageId: payload.messageId,
      rideId: payload.rideId,
      reason: payload.reason,
      details: payload.details,
    });
  },
};
