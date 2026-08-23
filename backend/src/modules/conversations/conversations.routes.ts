import { Router } from 'express';

import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { conversationsController } from './conversations.controller';
import {
  blockSchema,
  conversationIdSchema,
  createConversationSchema,
  listMessagesSchema,
  markReadSchema,
  reportSchema,
  sendMessageSchema,
  typingSchema,
  unblockSchema,
} from './conversations.schemas';

export const conversationsRouter = Router();

conversationsRouter.use(requireAuth);

/**
 * @openapi
 * /conversations:
 *   get:
 *     summary: List the authenticated user's inbox conversations with unread counts.
 */
conversationsRouter.get('/', asyncHandler(conversationsController.list));
conversationsRouter.post('/', validate(createConversationSchema), asyncHandler(conversationsController.start));
conversationsRouter.get('/:id', validate(conversationIdSchema), asyncHandler(conversationsController.messages));
conversationsRouter.get(
  '/:id/messages',
  validate(listMessagesSchema),
  asyncHandler(conversationsController.messages)
);
conversationsRouter.post(
  '/:id/messages',
  validate(sendMessageSchema),
  asyncHandler(conversationsController.sendMessage)
);
conversationsRouter.post('/:id/read', validate(markReadSchema), asyncHandler(conversationsController.markRead));
conversationsRouter.post('/:id/typing', validate(typingSchema), asyncHandler(conversationsController.typing));
conversationsRouter.post('/:id/block', validate(blockSchema), asyncHandler(conversationsController.blockUser));
conversationsRouter.post('/:id/unblock', validate(unblockSchema), asyncHandler(conversationsController.unblockUser));
conversationsRouter.post('/:id/report', validate(reportSchema), asyncHandler(conversationsController.reportUser));
