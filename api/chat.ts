import { apiClient } from './client';
import type { ChatMessage, ConversationSummary, MessageAttachment } from '../types';

type ConversationListEnvelope = {
  conversations: ConversationSummary[];
  unreadTotal: number;
};

type MessagesEnvelope = {
  messages: ChatMessage[];
};

type MessageEnvelope = {
  message: ChatMessage | null;
};

type ConversationEnvelope = {
  conversation: ConversationSummary;
};

type BlockEnvelope = {
  block: Record<string, unknown>;
};

type UnblockEnvelope = {
  blockedId: string;
  unblocked: boolean;
};

type ReportEnvelope = {
  report: Record<string, unknown>;
};

export const chatApi = {
  listConversations: async (): Promise<ConversationListEnvelope> => {
    const { data } = await apiClient.get<ConversationListEnvelope>('/conversations');
    return data;
  },

  startConversation: async (payload: {
    participantId: string;
    rideId?: string | null;
    bookingId?: string | null;
    type?: 'RIDE' | 'ADMIN' | 'DIRECT';
  }): Promise<ConversationSummary> => {
    const { data } = await apiClient.post<ConversationEnvelope>('/conversations', {
      participantId: payload.participantId,
      rideId: payload.rideId ?? undefined,
      bookingId: payload.bookingId ?? undefined,
      type: payload.type ?? 'DIRECT',
    });

    return data.conversation;
  },

  getConversation: async (conversationId: string, cursor?: string, take = 50): Promise<ChatMessage[]> => {
    const { data } = await apiClient.get<MessagesEnvelope>(`/conversations/${conversationId}/messages`, {
      params: {
        cursor,
        take,
      },
    });

    return data.messages;
  },

  sendMessage: async (
    conversationId: string,
    text: string,
    attachments: MessageAttachment[] = []
  ): Promise<ChatMessage> => {
    const { data } = await apiClient.post<MessageEnvelope>(`/conversations/${conversationId}/messages`, {
      text,
      attachments,
    });

    return data.message as ChatMessage;
  },

  markConversationRead: async (conversationId: string, messageId?: string): Promise<ChatMessage | null> => {
    const { data } = await apiClient.post<MessageEnvelope>(`/conversations/${conversationId}/read`, {
      messageId,
    });

    return data.message ?? null;
  },

  blockUser: async (conversationId: string, userId: string, reason?: string) => {
    const { data } = await apiClient.post<BlockEnvelope>(`/conversations/${conversationId}/block`, {
      userId,
      reason,
    });

    return data.block;
  },

  unblockUser: async (conversationId: string, userId: string): Promise<UnblockEnvelope> => {
    const { data } = await apiClient.post<UnblockEnvelope>(`/conversations/${conversationId}/unblock`, {
      userId,
    });

    return data;
  },

  reportUser: async (
    conversationId: string,
    reportedUserId: string,
    reason: string,
    details?: string,
    rideId?: string | null,
    messageId?: string | null
  ) => {
    const { data } = await apiClient.post<ReportEnvelope>(`/conversations/${conversationId}/report`, {
      reportedUserId,
      reason,
      details,
      rideId: rideId ?? undefined,
      messageId: messageId ?? undefined,
    });

    return data.report;
  },
};
