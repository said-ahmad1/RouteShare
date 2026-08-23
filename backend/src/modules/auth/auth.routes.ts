import { Router } from 'express';

import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import { authRateLimit } from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import { authController } from './auth.controller';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './auth.schemas';

export const authRouter = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register and set HTTP-only auth cookies.
 */
authRouter.post('/register', authRateLimit, validate(registerSchema), asyncHandler(authController.register));

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login and set HTTP-only auth cookies.
 */
authRouter.post('/login', authRateLimit, validate(loginSchema), asyncHandler(authController.login));
authRouter.post(
  '/forgot-password',
  authRateLimit,
  validate(forgotPasswordSchema),
  asyncHandler(authController.forgotPassword)
);
authRouter.post(
  '/reset-password',
  authRateLimit,
  validate(resetPasswordSchema),
  asyncHandler(authController.resetPassword)
);
authRouter.post('/refresh', authRateLimit, asyncHandler(authController.refresh));
authRouter.post('/logout', asyncHandler(authController.logout));
authRouter.post('/logout-everywhere', requireAuth, asyncHandler(authController.logoutEverywhere));
authRouter.get('/me', requireAuth, asyncHandler(authController.me));
