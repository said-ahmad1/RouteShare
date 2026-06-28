import type { NextFunction, Request, Response } from 'express';

import type { Role } from '../domain/types';
import { usersRepository } from '../modules/users/users.repository';
import { forbidden, unauthorized } from '../utils/errors';
import { verifyAccessToken } from '../utils/tokens';

const bearerToken = (header?: string) => {
  if (!header?.startsWith('Bearer ')) {
    return undefined;
  }

  return header.slice('Bearer '.length);
};

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.accessToken ?? bearerToken(req.headers.authorization);
    if (!token) {
      throw unauthorized();
    }

    const payload = verifyAccessToken(token);
    const user = await usersRepository.findAuthUserById(payload.sub);

    if (!user || user.status !== 'ACTIVE') {
      throw unauthorized('Your account is not active.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    };
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(unauthorized());
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(forbidden('Insufficient permissions.'));
      return;
    }

    next();
  };
