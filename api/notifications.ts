import { createNotification, listNotifications, markNotificationsAsRead } from './mockData';

const wait = (duration = 400) => new Promise((resolve) => setTimeout(resolve, duration));

export const notificationsApi = {
  list: async (userId: string) => {
    await wait();
    return listNotifications(userId);
  },

  markAllRead: async (userId: string) => {
    await wait(250);
    return markNotificationsAsRead(userId);
  },

  createRidePublishedNotice: async (userId: string, fromLocation: string, toLocation: string) => {
    await wait(150);
    return createNotification(userId, {
      title: 'Your ride is live',
      body: `${fromLocation} to ${toLocation} is now visible in the feed.`,
      type: 'ride',
    });
  },
};
