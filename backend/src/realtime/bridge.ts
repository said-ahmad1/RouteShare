import type { Server } from 'socket.io';

let realtimeServer: Server | null = null;

export const userRoom = (userId: string) => `user:${userId}`;
export const conversationRoom = (conversationId: string) => `conversation:${conversationId}`;

export const setRealtimeServer = (server: Server) => {
  realtimeServer = server;
};

export const getRealtimeServer = () => realtimeServer;

export const emitToUser = (userId: string, eventName: string, payload: unknown) => {
  realtimeServer?.to(userRoom(userId)).emit(eventName, payload);
};

export const emitToConversation = (conversationId: string, eventName: string, payload: unknown) => {
  realtimeServer?.to(conversationRoom(conversationId)).emit(eventName, payload);
};

export const emitConversationEvent = (
  conversationId: string,
  participantIds: string[],
  eventName: string,
  payload: unknown
) => {
  emitToConversation(conversationId, eventName, payload);

  for (const participantId of participantIds) {
    emitToUser(participantId, eventName, payload);
  }
};
