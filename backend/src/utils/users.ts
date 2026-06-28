import { serializeDocument } from './serialize';
import type { AccountStatus, PublicUser, Role } from '../domain/types';

type UserLike = {
  _id?: string;
  id?: string;
  email: string;
  fullName: string;
  photoUri?: string | null;
  role: Role;
  status: AccountStatus;
  createdAt?: Date;
};

export const toPublicUser = (user: UserLike | null | undefined): PublicUser | null => {
  if (!user) {
    return null;
  }

  const plain = serializeDocument<UserLike>(user);

  return {
    id: plain.id ?? plain._id ?? '',
    email: plain.email,
    fullName: plain.fullName,
    photoUri: plain.photoUri ?? null,
    role: plain.role,
    status: plain.status,
    createdAt: plain.createdAt,
  };
};
