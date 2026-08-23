import bcrypt from 'bcryptjs';

import { env, isProduction } from '../../config/env';
import { passwordResetDelivery } from '../../services/passwordResetDelivery';
import { AppError, unauthorized } from '../../utils/errors';
import {
  createPasswordResetToken,
  createRefreshToken,
  hashRefreshToken,
  hashToken,
  passwordResetExpiry,
  refreshExpiry,
  signAccessToken,
} from '../../utils/tokens';
import { toPublicUser } from '../../utils/users';
import { authRepository } from './auth.repository';
import type { ForgotPasswordInput, LoginInput, RegisterInput, ResetPasswordInput } from './auth.schemas';

type SessionMeta = {
  userAgent?: string;
  ipAddress?: string;
};

const issueSession = async (
  user: Awaited<ReturnType<typeof authRepository.findUserByEmail>>,
  meta: SessionMeta
) => {
  if (!user || user.status !== 'ACTIVE') {
    throw unauthorized('Invalid credentials.');
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  const refreshToken = createRefreshToken();

  await authRepository.createRefreshToken({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    userAgent: meta.userAgent,
    ipAddress: meta.ipAddress,
    expiresAt: refreshExpiry(),
  });

  return {
    accessToken,
    refreshToken,
    user: toPublicUser(user)!,
  };
};

const resetResponseMessage =
  'If an account exists for that email, password reset instructions have been sent.';

const buildResetUrl = (token: string) => {
  const resetUrl = new URL(env.PASSWORD_RESET_URL);
  resetUrl.searchParams.set('token', token);
  return resetUrl.toString();
};

export const authService = {
  register: async (payload: RegisterInput, meta: SessionMeta) => {
    const existing = await authRepository.findUserByEmail(payload.email);
    if (existing) {
      throw new AppError(409, 'That email is already in use.', 'EMAIL_IN_USE');
    }

    const passwordHash = await bcrypt.hash(payload.password, 12);
    const user = await authRepository.createUser({
      email: payload.email,
      fullName: payload.fullName,
      passwordHash,
      photoUri: payload.photoUri,
    });

    return issueSession(user as Awaited<ReturnType<typeof authRepository.findUserByEmail>>, meta);
  },

  login: async (payload: LoginInput, meta: SessionMeta) => {
    const user = await authRepository.findUserByEmail(payload.email);
    if (!user) {
      throw unauthorized('Invalid credentials.');
    }

    const isValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isValid) {
      throw unauthorized('Invalid credentials.');
    }

    return issueSession(user, meta);
  },

  refresh: async (refreshToken: string | undefined, meta: SessionMeta) => {
    if (!refreshToken) {
      throw unauthorized('Refresh token is missing.');
    }

    const stored = await authRepository.findRefreshToken(hashRefreshToken(refreshToken));
    const refreshUser = stored?.userId as
      | Awaited<ReturnType<typeof authRepository.findUserByEmail>>
      | string
      | undefined;

    if (
      !stored ||
      stored.revokedAt ||
      stored.expiresAt < new Date() ||
      !refreshUser ||
      typeof refreshUser === 'string'
    ) {
      throw unauthorized('Refresh token is invalid.');
    }

    await authRepository.revokeRefreshToken(stored.id);
    return issueSession(refreshUser, meta);
  },

  logout: async (refreshToken: string | undefined) => {
    if (!refreshToken) {
      return;
    }

    const stored = await authRepository.findRefreshToken(hashRefreshToken(refreshToken));
    if (stored && !stored.revokedAt) {
      await authRepository.revokeRefreshToken(stored.id);
    }
  },

  logoutEverywhere: async (userId: string) => authRepository.revokeAllForUser(userId),

  forgotPassword: async (payload: ForgotPasswordInput, meta: SessionMeta) => {
    const user = await authRepository.findUserByEmail(payload.email);
    if (!user || user.status !== 'ACTIVE') {
      return {
        message: resetResponseMessage,
      };
    }

    const resetToken = createPasswordResetToken();
    const expiresAt = passwordResetExpiry();

    await authRepository.consumeOutstandingPasswordResetTokens(user.id);
    await authRepository.createPasswordResetToken({
      userId: user.id,
      tokenHash: hashToken(resetToken),
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
      expiresAt,
    });

    const resetUrl = buildResetUrl(resetToken);
    await passwordResetDelivery.send({
      to: user.email,
      fullName: user.fullName,
      resetUrl,
      expiresInMinutes: env.PASSWORD_RESET_TTL_MINUTES,
    });

    return {
      message: resetResponseMessage,
      ...(isProduction
        ? {}
        : {
            resetToken,
            resetUrl,
            expiresAt: expiresAt.toISOString(),
          }),
    };
  },

  resetPassword: async (payload: ResetPasswordInput) => {
    const stored = await authRepository.findPasswordResetToken(hashToken(payload.token));
    const resetUser = stored?.userId;

    if (
      !stored ||
      stored.usedAt ||
      stored.expiresAt < new Date() ||
      !resetUser ||
      typeof resetUser === 'string' ||
      resetUser.status !== 'ACTIVE'
    ) {
      throw new AppError(422, 'This password reset link is invalid or expired.', 'PASSWORD_RESET_INVALID');
    }

    const passwordHash = await bcrypt.hash(payload.password, 12);
    await authRepository.updateUserPassword(resetUser.id, passwordHash);
    await Promise.all([
      authRepository.consumePasswordResetToken(stored.id),
      authRepository.revokeAllForUser(resetUser.id),
    ]);

    return {
      message: 'Your password has been reset. Please log in with your new password.',
    };
  },

  cookieTtl: () => ({
    accessToken: env.ACCESS_TOKEN_TTL,
    refreshTokenDays: env.REFRESH_TOKEN_DAYS,
  }),
};
