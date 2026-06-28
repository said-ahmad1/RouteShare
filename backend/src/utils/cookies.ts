import type { Response } from 'express';

import { env, isProduction } from '../config/env';

const baseCookie = {
  httpOnly: true,
  secure: env.COOKIE_SECURE || isProduction,
  sameSite: 'lax' as const,
  path: '/',
  domain: env.COOKIE_DOMAIN || undefined,
};

export const setAuthCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie('accessToken', accessToken, {
    ...baseCookie,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    ...baseCookie,
    maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie('accessToken', baseCookie);
  res.clearCookie('refreshToken', baseCookie);
};
