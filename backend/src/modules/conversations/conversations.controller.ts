import type { Request, Response } from 'express';

import { conversationsService } from './conversations.service';

export const conversationsController = {
  list: async (req: Request, res: Response) => {
    const conversations = await conversationsService.list(req.user!.id);
    const unreadTotal = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);
    res.json({ conversations, unreadTotal });
  },

  start: async (req: Request, res: Response) => {
    const conversation = await conversationsService.start(req.user!.id, req.body);
    res.status(201).json({ conversation });
  },

  messages: async (req: Request, res: Response) => {
    const conversationId = String(req.params.id);
    const messages = await conversationsService.getMessages(
      conversationId,
      req.user!.id,
      req.query.cursor as string | undefined,
      Number(req.query.take ?? 50)
    );
    res.json({ messages });
  },

  sendMessage: async (req: Request, res: Response) => {
    const conversationId = String(req.params.id);
    const result = await conversationsService.sendMessage(conversationId, req.user!.id, req.body);
    res.status(201).json(result);
  },

  markRead: async (req: Request, res: Response) => {
    const conversationId = String(req.params.id);
    const message = await conversationsService.markRead(conversationId, req.user!.id, req.body.messageId);
    res.json({ message });
  },

  typing: async (_req: Request, res: Response) => {
    res.status(204).send();
  },

  blockUser: async (req: Request, res: Response) => {
    const conversationId = String(req.params.id);
    const block = await conversationsService.blockUser(
      conversationId,
      req.user!.id,
      req.body.userId,
      req.body.reason
    );
    res.status(201).json({ block });
  },

  unblockUser: async (req: Request, res: Response) => {
    const conversationId = String(req.params.id);
    const result = await conversationsService.unblockUser(conversationId, req.user!.id, req.body.userId);
    res.json(result);
  },

  reportUser: async (req: Request, res: Response) => {
    const conversationId = String(req.params.id);
    const report = await conversationsService.reportUser(conversationId, req.user!.id, req.body);
    res.status(201).json({ report });
  },
};
