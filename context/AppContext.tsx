import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { authApi } from '../api/auth';
import { bookingsApi } from '../api/bookings';
import { chatApi } from '../api/chat';
import { notificationsApi } from '../api/notifications';
import { profileApi } from '../api/profile';
import { ridesApi } from '../api/rides';
import { isRemoteUrl, uploadsApi } from '../api/uploads';
import { STORAGE_KEYS } from '../constants/storage';
import { configureNotifications, registerPushNotifications, sendLocalNotification } from '../services/notifications';
import { realtimeService } from '../services/realtime';
import type {
  AppNotification,
  ChatMessage,
  ConversationSummary,
  CreateRideInput,
  LoginInput,
  MessageAttachment,
  RegisterInput,
  RidePost,
  SearchFilters,
  UpdateProfileInput,
  User,
} from '../types';

type ConversationStartInput = {
  participantId: string;
  rideId?: string | null;
  bookingId?: string | null;
  type?: 'RIDE' | 'ADMIN' | 'DIRECT';
};

type AppContextValue = {
  isBootstrapping: boolean;
  currentUser: User | null;
  isAuthenticated: boolean;
  feed: RidePost[];
  hasMoreFeed: boolean;
  unreadNotifications: number;
  notifications: AppNotification[];
  myRides: RidePost[];
  conversationList: ConversationSummary[];
  unreadConversations: number;
  conversations: Record<string, ChatMessage[]>;
  typingUsers: Record<string, string | null>;
  login: (payload: LoginInput) => Promise<void>;
  register: (payload: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshFeed: () => Promise<void>;
  loadMoreFeed: () => Promise<void>;
  searchRides: (filters: SearchFilters) => Promise<RidePost[]>;
  getRideById: (rideId: string) => Promise<RidePost | null>;
  createRide: (payload: CreateRideInput) => Promise<void>;
  deleteRide: (rideId: string) => Promise<void>;
  requestRide: (rideId: string, seatsRequested?: number) => Promise<ConversationSummary | null>;
  loadNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  loadConversations: () => Promise<void>;
  startConversation: (payload: ConversationStartInput) => Promise<string>;
  getConversation: (participantId: string, conversationId?: string) => Promise<ChatMessage[]>;
  markConversationRead: (participantId: string, conversationId?: string) => Promise<void>;
  sendMessage: (
    participantId: string,
    participantName: string,
    text: string,
    attachments?: MessageAttachment[],
    conversationId?: string
  ) => Promise<void>;
  sendTypingEvent: (participantId: string, isTyping: boolean, conversationId?: string) => void;
  blockUser: (participantId: string, reason?: string, conversationId?: string) => Promise<void>;
  unblockUser: (participantId: string, conversationId?: string) => Promise<boolean>;
  reportUser: (
    participantId: string,
    reason: string,
    details?: string,
    conversationId?: string,
    rideId?: string | null,
    messageId?: string | null
  ) => Promise<void>;
  updateProfile: (payload: UpdateProfileInput) => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

const upsertMessage = (messages: ChatMessage[] = [], nextMessage: ChatMessage) => {
  const withoutDuplicate = messages.filter((message) => message.id !== nextMessage.id);
  return [...withoutDuplicate, nextMessage];
};

const updateReadState = (messages: ChatMessage[] = [], messageId?: string, readAt?: string) =>
  messages.map((message) =>
    !messageId || message.id === messageId
      ? {
          ...message,
          status: 'read' as const,
          readAt: readAt ?? message.readAt ?? new Date().toISOString(),
        }
      : message
  );

const uploadPhotoIfNeeded = async (photoUri?: string | null) => {
  if (!photoUri || isRemoteUrl(photoUri)) {
    return photoUri ?? undefined;
  }

  const asset = await uploadsApi.uploadFile({
    uri: photoUri,
    name: `profile-photo-${Date.now()}.jpg`,
    mimeType: 'image/jpeg',
    purpose: 'avatar',
  });

  return asset.url;
};

const uploadAttachmentIfNeeded = async (attachment: MessageAttachment): Promise<MessageAttachment> => {
  if (isRemoteUrl(attachment.url)) {
    return attachment;
  }

  const asset = await uploadsApi.uploadFile({
    uri: attachment.url,
    name: attachment.name,
    mimeType: attachment.mimeType,
    purpose: 'chat',
  });

  return {
    ...attachment,
    id: asset.id,
    url: asset.url,
    name: asset.name,
    mimeType: asset.mimeType,
    size: asset.size,
  };
};

const loadPublicFeed = async (
  setFeed: React.Dispatch<React.SetStateAction<RidePost[]>>,
  setHasMoreFeed: React.Dispatch<React.SetStateAction<boolean>>,
  setFeedPage: React.Dispatch<React.SetStateAction<number>>
) => {
  const feedPageOne = await ridesApi.getFeed(1);
  setFeed(feedPageOne.items);
  setHasMoreFeed(feedPageOne.hasMore);
  setFeedPage(1);
};

const hasSessionHint = async () => (await AsyncStorage.getItem(STORAGE_KEYS.sessionHint)) === 'true';

const markSessionHint = async () => {
  await AsyncStorage.setItem(STORAGE_KEYS.sessionHint, 'true');
};

const clearSessionHint = async () => {
  await AsyncStorage.multiRemove([STORAGE_KEYS.sessionHint, STORAGE_KEYS.authToken, STORAGE_KEYS.userId]);
};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [feed, setFeed] = useState<RidePost[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [myRides, setMyRides] = useState<RidePost[]>([]);
  const [hasMoreFeed, setHasMoreFeed] = useState(true);
  const [feedPage, setFeedPage] = useState(1);
  const [conversationList, setConversationList] = useState<ConversationSummary[]>([]);
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({});
  const [typingUsers, setTypingUsers] = useState<Record<string, string | null>>({});

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;
  const unreadConversations = conversationList.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0
  );

  const syncAuthenticatedState = useCallback(async () => {
    const [feedPageOne, nextNotifications, nextMyRides, nextConversations] = await Promise.all([
      ridesApi.getFeed(1),
      notificationsApi.list(),
      ridesApi.getMyRides('me'),
      chatApi.listConversations(),
    ]);

    setFeed(feedPageOne.items);
    setHasMoreFeed(feedPageOne.hasMore);
    setFeedPage(1);
    setNotifications(nextNotifications.notifications);
    setMyRides(nextMyRides);
    setConversationList(nextConversations.conversations);
    void registerPushNotifications();
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        void configureNotifications();

        if (!(await hasSessionHint())) {
          await loadPublicFeed(setFeed, setHasMoreFeed, setFeedPage);
          return;
        }

        try {
          const restoredUser = await authApi.me();
          setCurrentUser(restoredUser);
          await syncAuthenticatedState();
        } catch {
          await clearSessionHint();
          await loadPublicFeed(setFeed, setHasMoreFeed, setFeedPage);
        }
      } catch (error) {
        console.warn('Unable to restore the saved Routeshare session.', error);
      } finally {
        setIsBootstrapping(false);
      }
    };

    void bootstrap();
  }, [syncAuthenticatedState]);

  const login = async (payload: LoginInput) => {
    const response = await authApi.login(payload);
    await markSessionHint();
    setCurrentUser(response.user);
    await syncAuthenticatedState();
  };

  const register = async (payload: RegisterInput) => {
    const { photoUri, ...registerPayload } = payload;
    const response = await authApi.register(registerPayload);
    await markSessionHint();
    const uploadedPhotoUri = await uploadPhotoIfNeeded(photoUri);
    const user = uploadedPhotoUri
      ? await profileApi.updateProfile(response.user.id, {
          fullName: response.user.fullName,
          email: response.user.email,
          photoUri: uploadedPhotoUri,
        })
      : response.user;

    setCurrentUser(user);
    await syncAuthenticatedState();
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      await clearSessionHint();
    }
    realtimeService.disconnect();
    setCurrentUser(null);
    setNotifications([]);
    setMyRides([]);
    setConversationList([]);
    setConversations({});
    setTypingUsers({});

    const feedPageOne = await ridesApi.getFeed(1);
    setFeed(feedPageOne.items);
    setHasMoreFeed(feedPageOne.hasMore);
    setFeedPage(1);
  };

  const refreshFeed = async () => {
    const feedPageOne = await ridesApi.getFeed(1);
    setFeed(feedPageOne.items);
    setHasMoreFeed(feedPageOne.hasMore);
    setFeedPage(1);

    if (currentUser) {
      const nextMyRides = await ridesApi.getMyRides(currentUser.id);
      setMyRides(nextMyRides);
    }
  };

  const loadMoreFeed = async () => {
    if (!hasMoreFeed) {
      return;
    }

    const nextPage = feedPage + 1;
    const response = await ridesApi.getFeed(nextPage);
    setFeed((currentFeed) => [...currentFeed, ...response.items]);
    setHasMoreFeed(response.hasMore);
    setFeedPage(nextPage);
  };

  const searchRides = async (filters: SearchFilters) => ridesApi.search(filters);

  const getRideById = async (rideId: string) => {
    const cachedRide = [...feed, ...myRides].find((ride) => ride.id === rideId);
    if (cachedRide) {
      return cachedRide;
    }

    return ridesApi.getById(rideId);
  };

  const createRide = async (payload: CreateRideInput) => {
    if (!currentUser) {
      throw new Error('You need to be logged in to post a ride.');
    }

    await ridesApi.createRide(currentUser.id, payload);
    await Promise.all([refreshFeed(), loadConversations()]);
  };

  const deleteRide = async (rideId: string) => {
    if (!currentUser) {
      throw new Error('You need to be logged in to delete a ride.');
    }

    await ridesApi.deleteRide(rideId);
    await refreshFeed();
  };

  const loadNotifications = useCallback(async () => {
    if (!currentUser) {
      return;
    }

    const nextNotifications = await notificationsApi.list();
    setNotifications(nextNotifications.notifications);
  }, [currentUser]);

  const markAllNotificationsRead = async () => {
    if (!currentUser) {
      return;
    }

    const nextNotifications = await notificationsApi.markAllRead();
    setNotifications(nextNotifications.notifications);
  };

  const loadConversations = useCallback(async () => {
    if (!currentUser) {
      return;
    }

    const nextConversations = await chatApi.listConversations();
    setConversationList(nextConversations.conversations);
  }, [currentUser]);

  const requestRide = async (rideId: string, seatsRequested = 1) => {
    if (!currentUser) {
      throw new Error('Please log in before requesting a seat.');
    }

    const { conversation } = await bookingsApi.createBooking({
      rideId,
      seatsRequested,
    });

    await Promise.all([refreshFeed(), loadConversations(), loadNotifications()]);
    return conversation ?? null;
  };

  const startConversation = useCallback(
    async (payload: ConversationStartInput) => {
      if (!currentUser) {
        throw new Error('Please log in before starting a conversation.');
      }

      const conversation = await chatApi.startConversation(payload);
      await loadConversations();
      return conversation.id;
    },
    [currentUser, loadConversations]
  );

  const getConversation = useCallback(
    async (participantId: string, conversationId?: string) => {
      if (!currentUser || !conversationId) {
        return [];
      }

      await chatApi.markConversationRead(conversationId);
      const messages = await chatApi.getConversation(conversationId);
      setConversations((currentConversations) => ({
        ...currentConversations,
        [participantId]: messages,
        [conversationId]: messages,
      }));
      await loadConversations();
      return messages;
    },
    [currentUser, loadConversations]
  );

  const markConversationRead = async (participantId: string, conversationId?: string) => {
    if (!currentUser || !conversationId) {
      return;
    }

    const message = await chatApi.markConversationRead(conversationId);
    const readAt = message?.readAt ?? new Date().toISOString();
    const messages = await chatApi.getConversation(conversationId);
    setConversations((currentConversations) => ({
      ...currentConversations,
      [participantId]: updateReadState(messages, message?.id, readAt),
      [conversationId]: updateReadState(messages, message?.id, readAt),
    }));
    await loadConversations();
  };

  const sendMessage = async (
    participantId: string,
    _participantName: string,
    text: string,
    attachments: MessageAttachment[] = [],
    conversationId?: string
  ) => {
    if (!currentUser) {
      throw new Error('Please log in before sending a message.');
    }

    if (!conversationId) {
      throw new Error('Conversation not ready yet.');
    }

    const uploadedAttachments = await Promise.all(attachments.map(uploadAttachmentIfNeeded));

    if (realtimeService.isConnected()) {
      realtimeService.sendMessage(conversationId, text, uploadedAttachments);
      return;
    }

    const sentMessage = await chatApi.sendMessage(conversationId, text, uploadedAttachments);
    setConversations((currentConversations) => ({
      ...currentConversations,
      [participantId]: upsertMessage(currentConversations[participantId], sentMessage),
      [conversationId]: upsertMessage(currentConversations[conversationId], sentMessage),
    }));
    await loadConversations();
  };

  const sendTypingEvent = (participantId: string, isTyping: boolean, conversationId?: string) => {
    realtimeService.setTyping(conversationId ?? participantId, isTyping);
  };

  const blockUser = async (participantId: string, reason?: string, conversationId?: string) => {
    if (!currentUser || !conversationId) {
      throw new Error('Please log in before blocking a user.');
    }

    await chatApi.blockUser(conversationId, participantId, reason);
  };

  const unblockUser = async (participantId: string, conversationId?: string) => {
    if (!currentUser || !conversationId) {
      throw new Error('Please log in before unblocking a user.');
    }

    const result = await chatApi.unblockUser(conversationId, participantId);
    return result.unblocked;
  };

  const reportUser = async (
    participantId: string,
    reason: string,
    details?: string,
    conversationId?: string,
    rideId?: string | null,
    messageId?: string | null
  ) => {
    if (!currentUser || !conversationId) {
      throw new Error('Please log in before reporting a user.');
    }

    await chatApi.reportUser(conversationId, participantId, reason, details, rideId, messageId);
  };

  useEffect(() => {
    if (!currentUser) {
      realtimeService.disconnect();
      return;
    }

    let isMounted = true;
    const cleanups: (() => void)[] = [];

    void (async () => {
      await realtimeService.connect();

      if (!isMounted) {
        return;
      }

      cleanups.push(
        realtimeService.on('message:new', async ({ conversationId, message }) => {
          const participantId =
            message.senderId === currentUser.id ? message.receiverId : message.senderId;

          setConversations((currentConversations) => ({
            ...currentConversations,
            [participantId]: upsertMessage(currentConversations[participantId], message),
            [conversationId]: upsertMessage(currentConversations[conversationId], message),
          }));

          await loadConversations();
          if (message.senderId !== currentUser.id) {
            await sendLocalNotification('New message', message.text || 'Attachment received');
          }
        })
      );

      cleanups.push(
        realtimeService.on('message:read', ({ conversationId, messageId, readAt }) => {
          setConversations((currentConversations) => ({
            ...currentConversations,
            [conversationId]: updateReadState(currentConversations[conversationId], messageId, readAt),
          }));
        })
      );

      cleanups.push(
        realtimeService.on('typing:update', (payload) => {
          setTypingUsers((currentTypingUsers) => ({
            ...currentTypingUsers,
            [payload.conversationId]: payload.isTyping ? payload.fullName : null,
            [payload.userId]: payload.isTyping ? payload.fullName : null,
          }));
        })
      );

      cleanups.push(
        realtimeService.on('notification:new', (notification) => {
          setNotifications((currentNotifications) => [
            notification,
            ...currentNotifications.filter((item) => item.id !== notification.id),
          ]);
        })
      );

      cleanups.push(
        realtimeService.on('inbox:unread-counts', (payload) => {
          setConversationList((currentConversations) =>
            currentConversations.map((conversation) => {
              const nextCount = payload.conversations.find(
                (item) => item.conversationId === conversation.id
              )?.unreadCount;

              return typeof nextCount === 'number'
                ? { ...conversation, unreadCount: nextCount }
                : conversation;
            })
          );
        })
      );
    })();

    return () => {
      isMounted = false;
      cleanups.forEach((cleanup) => cleanup());
      realtimeService.disconnect();
    };
  }, [currentUser, loadConversations]);

  const updateProfile = async (payload: UpdateProfileInput) => {
    if (!currentUser) {
      throw new Error('You need an active session to update the profile.');
    }

    const uploadedPhotoUri = await uploadPhotoIfNeeded(payload.photoUri);
    const updatedUser = await profileApi.updateProfile(currentUser.id, {
      ...payload,
      photoUri: uploadedPhotoUri,
    });
    setCurrentUser(updatedUser);
    await syncAuthenticatedState();
  };

  return (
    <AppContext.Provider
      value={{
        isBootstrapping,
        currentUser,
        isAuthenticated: Boolean(currentUser),
        feed,
        hasMoreFeed,
        unreadNotifications,
        notifications,
        myRides,
        conversationList,
        unreadConversations,
        conversations,
        typingUsers,
        login,
        register,
        logout,
        refreshFeed,
        loadMoreFeed,
        searchRides,
        getRideById,
        createRide,
        deleteRide,
        requestRide,
        loadNotifications,
        markAllNotificationsRead,
        loadConversations,
        startConversation,
        getConversation,
        markConversationRead,
        sendMessage,
        sendTypingEvent,
        blockUser,
        unblockUser,
        reportUser,
        updateProfile,
      }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used inside AppProvider.');
  }

  return context;
};
