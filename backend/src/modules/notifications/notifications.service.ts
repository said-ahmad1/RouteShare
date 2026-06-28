import { emitToUser } from '../../realtime/bridge';
import { logger } from '../../lib/logger';
import { serializeDocument } from '../../utils/serialize';
import { pushNotifications } from '../../services/pushNotifications';
import { toPublicUser } from '../../utils/users';
import { notificationsRepository } from './notifications.repository';

const toNotificationResponse = (notification: any) => {
  const plain = serializeDocument<any>(notification);
  const typeMap: Record<string, string> = {
    MESSAGE: 'message',
    BOOKING: 'interest',
    RIDE: 'ride',
    SYSTEM: 'system',
    REPORT: 'system',
  };

  return {
    id: plain.id,
    recipientId: plain.userId,
    actor: toPublicUser(plain.actorId) ?? undefined,
    title: plain.title,
    body: plain.body,
    type: typeMap[String(plain.type)] ?? String(plain.type).toLowerCase(),
    data: plain.data,
    createdAt: plain.createdAt instanceof Date ? plain.createdAt.toISOString() : plain.createdAt,
    isRead: plain.isRead,
  };
};

export const notificationsService = {
  list: async (userId: string) =>
    (await notificationsRepository.listForUser(userId)).map(toNotificationResponse),
  unreadCount: (userId: string) => notificationsRepository.unreadCount(userId),
  create: async (data: Record<string, unknown>) => {
    const notification = await notificationsRepository.create(data);
    const response = toNotificationResponse(notification);
    try {
      emitToUser(String(data.userId), 'notification:new', response);
      await pushNotifications.sendToUser(String(data.userId), {
        title: response.title,
        body: response.body,
        data: {
          notificationId: response.id,
          ...(typeof response.data === 'object' && response.data !== null ? response.data : {}),
        },
      });
    } catch (error) {
      logger.warn({ error, userId: data.userId }, 'Unable to emit notification');
    }
    return response;
  },
  markAllRead: async (userId: string) => {
    await notificationsRepository.markAllRead(userId);
    return notificationsService.list(userId);
  },
  markRead: async (notificationId: string, userId: string) => {
    const notification = await notificationsRepository.markRead(notificationId, userId);
    return notification ? toNotificationResponse(notification) : null;
  },
};
