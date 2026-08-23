import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env';

type AccessPayload = {
  sub: string;
  email: string;
  role: string;
};

export const signAccessToken = (payload: AccessPayload) =>
  jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL,
  } as SignOptions);

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessPayload & jwt.JwtPayload;

export const createRefreshToken = () => crypto.randomBytes(48).toString('base64url');

export const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const hashRefreshToken = hashToken;

export const createPasswordResetToken = () => crypto.randomBytes(32).toString('base64url');

export const refreshExpiry = () => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.REFRESH_TOKEN_DAYS);
  return expiresAt;
};

export const passwordResetExpiry = () => {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + env.PASSWORD_RESET_TTL_MINUTES);
  return expiresAt;
};
