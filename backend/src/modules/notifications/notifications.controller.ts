import type { Request, Response } from 'express';

import { notificationsService } from './notifications.service';

export const notificationsController = {
  list: async (req: Request, res: Response) => {
    const [notifications, unreadCount] = await Promise.all([
      notificationsService.list(req.user!.id),
      notificationsService.unreadCount(req.user!.id),
    ]);
    res.json({ notifications, unreadCount });
  },

  markAllRead: async (req: Request, res: Response) => {
    const notifications = await notificationsService.markAllRead(req.user!.id);
    res.json({ notifications, unreadCount: 0 });
  },

  markRead: async (req: Request, res: Response) => {
    const notification = await notificationsService.markRead(String(req.params.id), req.user!.id);
    res.json({ notification });
  },
};
