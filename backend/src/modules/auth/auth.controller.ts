import type { Request, Response } from 'express';

import { clearAuthCookies, setAuthCookies } from '../../utils/cookies';
import { authService } from './auth.service';

const metaFromRequest = (req: Request) => ({
  userAgent: req.headers['user-agent'],
  ipAddress: req.ip,
});

export const authController = {
  register: async (req: Request, res: Response) => {
    const session = await authService.register(req.body, metaFromRequest(req));
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.status(201).json({ user: session.user });
  },

  login: async (req: Request, res: Response) => {
    const session = await authService.login(req.body, metaFromRequest(req));
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.json({ user: session.user });
  },

  refresh: async (req: Request, res: Response) => {
    const session = await authService.refresh(req.cookies?.refreshToken, metaFromRequest(req));
    setAuthCookies(res, session.accessToken, session.refreshToken);
    res.json({ user: session.user });
  },

  logout: async (req: Request, res: Response) => {
    await authService.logout(req.cookies?.refreshToken);
    clearAuthCookies(res);
    res.status(204).send();
  },

  logoutEverywhere: async (req: Request, res: Response) => {
    await authService.logoutEverywhere(req.user!.id);
    clearAuthCookies(res);
    res.status(204).send();
  },

  forgotPassword: async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body, metaFromRequest(req));
    res.json(result);
  },

  resetPassword: async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.body);
    clearAuthCookies(res);
    res.json(result);
  },

  me: async (req: Request, res: Response) => {
    res.json({ user: req.user });
  },
};
