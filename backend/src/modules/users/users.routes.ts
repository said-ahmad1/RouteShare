import { Router } from 'express';

import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { usersController } from './users.controller';
import { pushTokenSchema, updateProfileSchema } from './users.schemas';

export const usersRouter = Router();

usersRouter.use(requireAuth);
usersRouter.get('/me', asyncHandler(usersController.me));
usersRouter.patch('/me', validate(updateProfileSchema), asyncHandler(usersController.updateMe));
usersRouter.post('/me/push-tokens', validate(pushTokenSchema), asyncHandler(usersController.registerPushToken));
usersRouter.delete('/me/push-tokens', validate(pushTokenSchema), asyncHandler(usersController.unregisterPushToken));
