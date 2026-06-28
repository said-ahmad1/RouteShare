import bcrypt from 'bcryptjs';

import { env } from '../../config/env';
import { AppError, unauthorized } from '../../utils/errors';
import { createRefreshToken, hashRefreshToken, refreshExpiry, signAccessToken } from '../../utils/tokens';
import { toPublicUser } from '../../utils/users';
import { authRepository } from './auth.repository';
import type { LoginInput, RegisterInput } from './auth.schemas';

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

  cookieTtl: () => ({
    accessToken: env.ACCESS_TOKEN_TTL,
    refreshTokenDays: env.REFRESH_TOKEN_DAYS,
  }),
};
