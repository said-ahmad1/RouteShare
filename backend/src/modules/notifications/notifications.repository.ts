import { NotificationModel } from '../../models/notification.model';

export const notificationsRepository = {
  listForUser: async (userId: string) =>
    NotificationModel.find({
      userId,
    })
      .populate({
        path: 'actorId',
        select: 'email fullName photoUri role status createdAt',
      } as any)
      .sort({
        createdAt: -1,
      })
      .limit(100),

  unreadCount: (userId: string) =>
    NotificationModel.countDocuments({
      userId,
      isRead: false,
    }),

  create: async (data: Record<string, unknown>) =>
    NotificationModel.create(data).then((notification) =>
      notification.populate({
        path: 'actorId',
        select: 'email fullName photoUri role status createdAt',
      } as any)
    ),

  markAllRead: (userId: string) =>
    NotificationModel.updateMany(
      {
        userId,
        isRead: false,
      },
      {
        isRead: true,
      }
    ),

  markRead: (notificationId: string, userId: string) =>
    NotificationModel.findOneAndUpdate(
      {
        _id: notificationId,
        userId,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    ).populate({
      path: 'actorId',
      select: 'email fullName photoUri role status createdAt',
    } as any),
};
