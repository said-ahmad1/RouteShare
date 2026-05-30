import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import { STORAGE_KEYS } from '../constants/storage';

export const apiClient = axios.create({
  baseURL: 'https://api.routeshare.local/v1',
  timeout: 10000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(STORAGE_KEYS.authToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
