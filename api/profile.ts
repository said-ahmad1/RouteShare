import type { UpdateProfileInput } from '../types';
import { findUserById, updateUser } from './mockData';

const wait = (duration = 400) => new Promise((resolve) => setTimeout(resolve, duration));

export const profileApi = {
  getProfile: async (userId: string) => {
    await wait(250);

    const user = findUserById(userId);
    if (!user) {
      throw new Error('Unable to restore the saved session.');
    }

    return user;
  },

  updateProfile: async (userId: string, payload: UpdateProfileInput) => {
    await wait(450);
    return updateUser(userId, payload);
  },
};
