import type { Request, Response } from 'express';

import { usersRepository } from './users.repository';

export const usersController = {
  me: async (req: Request, res: Response) => {
    const user = await usersRepository.findById(req.user!.id);
    res.json({ user });
  },

  updateMe: async (req: Request, res: Response) => {
    const user = await usersRepository.updateProfile(req.user!.id, req.body);
    res.json({ user });
  },

  registerPushToken: async (req: Request, res: Response) => {
    await usersRepository.registerPushToken(req.user!.id, req.body);
    res.status(204).send();
  },

  unregisterPushToken: async (req: Request, res: Response) => {
    await usersRepository.unregisterPushToken(req.user!.id, req.body.token);
    res.status(204).send();
  },
};
