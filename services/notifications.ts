import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { notificationsApi } from '../api/notifications';

type ExpoNotificationsModule = typeof import('expo-notifications');

let isConfigured = false;
let registeredPushToken: string | null = null;
let notificationsModule: ExpoNotificationsModule | null = null;

const isExpoGo = Constants.appOwnership === 'expo';

const loadNotificationsModule = async (): Promise<ExpoNotificationsModule | null> => {
  if (isExpoGo && Platform.OS === 'android') {
    return null;
  }

  try {
    notificationsModule ??= await import('expo-notifications');
    return notificationsModule;
  } catch {
    return null;
  }
};

const projectId =
  Constants.easConfig?.projectId ??
  Constants.expoConfig?.extra?.eas?.projectId ??
  Constants.manifest2?.extra?.eas?.projectId;

export const configureNotifications = async () => {
  if (isConfigured) {
    return true;
  }

  try {
    const Notifications = await loadNotificationsModule();
    if (!Notifications) {
      return false;
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 150, 100, 150],
        lightColor: '#1F8F5F',
      });
    }

    const existingPermission = await Notifications.getPermissionsAsync();
    if (existingPermission.status !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }

    isConfigured = true;
    return true;
  } catch (error) {
    console.warn('Notifications are unavailable in the current Expo environment.', error);
    return false;
  }
};

export const registerPushNotifications = async () => {
  const ready = await configureNotifications();
  if (!ready || !projectId) {
    return null;
  }

  try {
    const Notifications = await loadNotificationsModule();
    if (!Notifications) {
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    if (registeredPushToken === token.data) {
      return token.data;
    }

    await notificationsApi.registerPushToken({
      token: token.data,
      platform:
        Platform.OS === 'ios' || Platform.OS === 'android' || Platform.OS === 'web'
          ? Platform.OS
          : 'unknown',
    });
    registeredPushToken = token.data;
    return token.data;
  } catch (error) {
    console.warn('Unable to register push notifications.', error);
    return null;
  }
};

export const sendLocalNotification = async (title: string, body: string) => {
  const ready = await configureNotifications();
  if (!ready) {
    return;
  }

  try {
    const Notifications = await loadNotificationsModule();
    if (!Notifications) {
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: false,
      },
      trigger: null,
    });
  } catch (error) {
    console.warn('Unable to schedule a local notification.', error);
  }
};
