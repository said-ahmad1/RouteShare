import type { AppNotification, ChatMessage, MessageAttachment } from '../types';
import { resolveRealtimeUrl } from '../utils/runtimeUrls';

type ServerToClientEvents = {
  'message:new': (payload: { conversationId: string; message: ChatMessage }) => void;
  'message:read': (payload: {
    conversationId: string;
    messageId?: string;
    readerId: string;
    readAt: string;
  }) => void;
  'typing:update': (payload: {
    conversationId: string;
    userId: string;
    fullName: string;
    isTyping: boolean;
  }) => void;
  'notification:new': (notification: AppNotification) => void;
  'inbox:unread-counts': (payload: {
    unreadTotal: number;
    conversations: { conversationId: string; unreadCount: number }[];
  }) => void;
};

const isProduction = process.env.NODE_ENV === 'production';
const realtimeUrl = resolveRealtimeUrl();

type SocketLike = {
  connected: boolean;
  emit: (eventName: string, ...args: any[]) => SocketLike;
  on: (eventName: string, handler: (...args: any[]) => void) => SocketLike;
  off: (eventName: string, handler: (...args: any[]) => void) => SocketLike;
  disconnect: () => void;
};

class RealtimeService {
  private socket?: SocketLike;
  private socketFactoryPromise?: Promise<(url: string, options?: Record<string, unknown>) => SocketLike>;

  private async loadSocketFactory() {
    if (!this.socketFactoryPromise) {
      this.socketFactoryPromise = import('socket.io-client')
        .then((module) => module.io)
        .catch(async () => (await import('./socketIoShim')).io);
    }

    return this.socketFactoryPromise;
  }

  async connect() {
    if (!realtimeUrl || this.socket?.connected) {
      if (!realtimeUrl && isProduction) {
        throw new Error('EXPO_PUBLIC_REALTIME_URL or EXPO_PUBLIC_API_URL must be set for production builds.');
      }

      return this.socket;
    }

    const io = await this.loadSocketFactory();
    this.socket = io(realtimeUrl, {
      transports: ['websocket'],
      withCredentials: true,
      reconnectionAttempts: 8,
      reconnectionDelay: 800,
    });

    return this.socket;
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = undefined;
  }

  isConnected() {
    return Boolean(this.socket?.connected);
  }

  joinConversation(conversationId: string) {
    this.socket?.emit('conversation:join', { conversationId });
  }

  leaveConversation(conversationId: string) {
    this.socket?.emit('conversation:leave', { conversationId });
  }

  sendMessage(conversationId: string, text: string, attachments: MessageAttachment[] = []) {
    this.socket?.emit('message:send', { conversationId, text, attachments });
  }

  markRead(conversationId: string, messageId?: string) {
    this.socket?.emit('message:read', { conversationId, messageId });
  }

  setTyping(conversationId: string, isTyping: boolean) {
    this.socket?.emit(isTyping ? 'typing:start' : 'typing:stop', { conversationId });
  }

  on<EventName extends keyof ServerToClientEvents>(
    eventName: EventName,
    handler: ServerToClientEvents[EventName]
  ) {
    this.socket?.on(eventName, handler);
    return () => {
      this.socket?.off(eventName, handler);
    };
  }
}

export const realtimeService = new RealtimeService();
