import { apiClient } from './client';
import type { UpdateProfileInput, User } from '../types';

type UserEnvelope = {
  user: User;
};

export const profileApi = {
  getProfile: async (): Promise<User> => {
    const { data } = await apiClient.get<UserEnvelope>('/users/me');
    return data.user;
  },

  updateProfile: async (_userId: string, payload: UpdateProfileInput): Promise<User> => {
    const { data } = await apiClient.patch<UserEnvelope>('/users/me', {
      fullName: payload.fullName,
      email: payload.email,
      photoUri: payload.photoUri ?? null,
    });
    return data.user;
  },
};
