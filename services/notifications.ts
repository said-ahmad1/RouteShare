import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let isConfigured = false;

export const configureNotifications = async () => {
  if (isConfigured) {
    return true;
  }

  try {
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

export const sendLocalNotification = async (title: string, body: string) => {
  const ready = await configureNotifications();
  if (!ready) {
    return;
  }

  try {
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
