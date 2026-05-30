import { apiClient } from './client';
import { createUser, findUserByEmail } from './mockData';
import type { AuthResponse, LoginInput, RegisterInput } from '../types';

const wait = (duration = 500) => new Promise((resolve) => setTimeout(resolve, duration));

export const authApi = {
  login: async (payload: LoginInput): Promise<AuthResponse> => {
    await wait();

    const existingUser = findUserByEmail(payload.email);
    if (!existingUser) {
      throw new Error('No account found for that email. Try registering first.');
    }

    return {
      token: `mock-token-${existingUser.id}`,
      user: existingUser,
    };
  },

  register: async (payload: RegisterInput): Promise<AuthResponse> => {
    await wait(700);

    const existingUser = findUserByEmail(payload.email);
    if (existingUser) {
      throw new Error('That email is already in use.');
    }

    const newUser = createUser(payload.fullName, payload.email, payload.photoUri);

    return {
      token: `mock-token-${newUser.id}`,
      user: newUser,
    };
  },

  logout: async () => {
    await wait(250);
  },

  healthcheck: async () => apiClient.get('/health'),
};
