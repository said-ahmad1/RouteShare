import axios from 'axios';

import { apiClient, apiRootUrl } from './client';
import type {
  AuthResponse,
  ForgotPasswordInput,
  ForgotPasswordResponse,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  User,
} from '../types';

type AuthEnvelope = {
  user: User;
};

const unwrapUser = (response: AuthEnvelope): AuthResponse => ({
  user: response.user,
});

export const authApi = {
  login: async (payload: LoginInput): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthEnvelope>('/auth/login', payload);
    return unwrapUser(data);
  },

  register: async (payload: RegisterInput): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthEnvelope>('/auth/register', payload);
    return unwrapUser(data);
  },

  refresh: async (): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthEnvelope>('/auth/refresh');
    return unwrapUser(data);
  },

  me: async (): Promise<User> => {
    const { data } = await apiClient.get<AuthEnvelope>('/auth/me');
    return data.user;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  requestPasswordReset: async (payload: ForgotPasswordInput): Promise<ForgotPasswordResponse> => {
    const { data } = await apiClient.post<ForgotPasswordResponse>('/auth/forgot-password', payload);
    return data;
  },

  resetPassword: async (payload: ResetPasswordInput): Promise<{ message: string }> => {
    const { data } = await apiClient.post<{ message: string }>('/auth/reset-password', payload);
    return data;
  },

  healthcheck: async () => axios.get(`${apiRootUrl}/health`),
};
