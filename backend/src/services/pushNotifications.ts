import { Expo } from 'expo-server-sdk';

import { env } from '../config/env';
import { logger } from '../lib/logger';
import { usersRepository } from '../modules/users/users.repository';

const expo = new Expo(env.EXPO_ACCESS_TOKEN ? { accessToken: env.EXPO_ACCESS_TOKEN } : undefined);

export const pushNotifications = {
  sendToUser: async (userId: string, notification: { title: string; body: string; data?: Record<string, unknown> }) => {
    const tokens = await usersRepository.findPushTokensByUserId(userId);
    const validTokens = tokens.filter((token) => Expo.isExpoPushToken(token));

    if (!validTokens.length) {
      return;
    }

    const messages = validTokens.map((to) => ({
      to,
      sound: 'default' as const,
      title: notification.title,
      body: notification.body,
      data: notification.data ?? {},
    }));

    try {
      const chunks = expo.chunkPushNotifications(messages);
      for (const chunk of chunks) {
        await expo.sendPushNotificationsAsync(chunk);
      }
    } catch (error) {
      logger.warn({ error, userId }, 'Unable to send Expo push notification');
    }
  },
};
