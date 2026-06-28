import type { Role } from '../domain/types';

declare global {
  namespace Express {
    interface AuthUser {
      id: string;
      email: string;
      fullName: string;
      role: Role;
    }

    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
