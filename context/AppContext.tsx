import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { authApi } from '../api/auth';
import { chatApi } from '../api/chat';
import { notificationsApi } from '../api/notifications';
import { profileApi } from '../api/profile';
import { ridesApi } from '../api/rides';
import { STORAGE_KEYS } from '../constants/storage';
import { configureNotifications, sendLocalNotification } from '../services/notifications';
import type {
  AppNotification,
  ChatMessage,
  CreateRideInput,
  LoginInput,
  RegisterInput,
  RidePost,
  SearchFilters,
  UpdateProfileInput,
  User,
} from '../types';

type AppContextValue = {
  isBootstrapping: boolean;
  currentUser: User | null;
  isAuthenticated: boolean;
  feed: RidePost[];
  hasMoreFeed: boolean;
  unreadNotifications: number;
  notifications: AppNotification[];
  myRides: RidePost[];
  conversations: Record<string, ChatMessage[]>;
  login: (payload: LoginInput) => Promise<void>;
  register: (payload: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshFeed: () => Promise<void>;
  loadMoreFeed: () => Promise<void>;
  searchRides: (filters: SearchFilters) => Promise<RidePost[]>;
  createRide: (payload: CreateRideInput) => Promise<void>;
  loadNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  getConversation: (participantId: string) => Promise<ChatMessage[]>;
  sendMessage: (participantId: string, participantName: string, text: string) => Promise<void>;
  updateProfile: (payload: UpdateProfileInput) => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [feed, setFeed] = useState<RidePost[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [myRides, setMyRides] = useState<RidePost[]>([]);
  const [hasMoreFeed, setHasMoreFeed] = useState(true);
  const [feedPage, setFeedPage] = useState(1);
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({});

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  const syncUserData = async (userId: string) => {
    const [feedPageOne, nextNotifications, nextMyRides] = await Promise.all([
      ridesApi.getFeed(1),
      notificationsApi.list(userId),
      ridesApi.getMyRides(userId),
    ]);

    setFeed(feedPageOne.items);
    setHasMoreFeed(feedPageOne.hasMore);
    setFeedPage(1);
    setNotifications(nextNotifications);
    setMyRides(nextMyRides);
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        void configureNotifications();

        const storedUserId = await AsyncStorage.getItem(STORAGE_KEYS.userId);
        if (storedUserId) {
          const restoredUser = await profileApi.getProfile(storedUserId);
          setCurrentUser(restoredUser);
          await syncUserData(restoredUser.id);
        } else {
          const feedPageOne = await ridesApi.getFeed(1);
          setFeed(feedPageOne.items);
          setHasMoreFeed(feedPageOne.hasMore);
        }
      } catch (error) {
        console.warn('Unable to restore the saved Routeshare session.', error);
      } finally {
        setIsBootstrapping(false);
      }
    };

    void bootstrap();
  }, []);

  const persistSession = async (token: string, user: User) => {
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.authToken, token),
      AsyncStorage.setItem(STORAGE_KEYS.userId, user.id),
    ]);
    setCurrentUser(user);
    await syncUserData(user.id);
  };

  const login = async (payload: LoginInput) => {
    const response = await authApi.login(payload);
    await persistSession(response.token, response.user);
  };

  const register = async (payload: RegisterInput) => {
    const response = await authApi.register(payload);
    await persistSession(response.token, response.user);
  };

  const logout = async () => {
    await authApi.logout();
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.authToken),
      AsyncStorage.removeItem(STORAGE_KEYS.userId),
    ]);
    setCurrentUser(null);
    setNotifications([]);
    setMyRides([]);
    setConversations({});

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

  const createRide = async (payload: CreateRideInput) => {
    if (!currentUser) {
      throw new Error('You need to be logged in to post a ride.');
    }

    await ridesApi.createRide(currentUser.id, payload);
    await notificationsApi.createRidePublishedNotice(
      currentUser.id,
      payload.fromLocation,
      payload.toLocation
    );
    await Promise.all([refreshFeed(), loadNotifications()]);
  };

  const loadNotifications = useCallback(async () => {
    if (!currentUser) {
      return;
    }

    const nextNotifications = await notificationsApi.list(currentUser.id);
    setNotifications(nextNotifications);
  }, [currentUser]);

  const markAllNotificationsRead = async () => {
    if (!currentUser) {
      return;
    }

    const nextNotifications = await notificationsApi.markAllRead(currentUser.id);
    setNotifications(nextNotifications);
  };

  const getConversation = useCallback(
    async (participantId: string) => {
      if (!currentUser) {
        return [];
      }

      const messages = await chatApi.getConversation(currentUser.id, participantId);
      setConversations((currentConversations) => ({
        ...currentConversations,
        [participantId]: messages,
      }));
      return messages;
    },
    [currentUser]
  );

  const sendMessage = async (participantId: string, participantName: string, text: string) => {
    if (!currentUser) {
      throw new Error('Please log in before sending a message.');
    }

    const sentMessage = await chatApi.sendMessage(currentUser.id, participantId, text);
    setConversations((currentConversations) => ({
      ...currentConversations,
      [participantId]: [...(currentConversations[participantId] ?? []), sentMessage],
    }));

    setTimeout(() => {
      void (async () => {
        const reply = await chatApi.createAutomatedReply(currentUser.id, participantId, participantName);

        setConversations((currentConversations) => ({
          ...currentConversations,
          [participantId]: [...(currentConversations[participantId] ?? []), reply],
        }));

        await loadNotifications();
        await sendLocalNotification(`${participantName} replied`, reply.text);
      })();
    }, 1200);
  };

  const updateProfile = async (payload: UpdateProfileInput) => {
    if (!currentUser) {
      throw new Error('You need an active session to update the profile.');
    }

    const updatedUser = await profileApi.updateProfile(currentUser.id, payload);
    setCurrentUser(updatedUser);
    await AsyncStorage.setItem(STORAGE_KEYS.userId, updatedUser.id);
    await syncUserData(updatedUser.id);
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
        conversations,
        login,
        register,
        logout,
        refreshFeed,
        loadMoreFeed,
        searchRides,
        createRide,
        loadNotifications,
        markAllNotificationsRead,
        getConversation,
        sendMessage,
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
