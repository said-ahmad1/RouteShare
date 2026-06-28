import Constants from 'expo-constants';

const isProduction = process.env.NODE_ENV === 'production';
const backendPort = 4000;

const normalizeHost = (value?: string | null) => {
  if (!value) {
    return undefined;
  }

  try {
    const parsed = value.includes('://') ? new URL(value) : new URL(`http://${value}`);
    return parsed.hostname || undefined;
  } catch {
    return value.split(':')[0]?.replace(/^exp(s)?:\/\//, '') || undefined;
  }
};

const getDevHost = () => {
  const expoHost =
    normalizeHost(Constants.expoConfig?.hostUri) ||
    normalizeHost(Constants.linkingUri) ||
    normalizeHost(typeof window !== 'undefined' ? window.location.host : undefined);

  return expoHost;
};

export const resolveApiBaseUrl = () => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configuredUrl) {
    return configuredUrl;
  }

  if (isProduction) {
    throw new Error('EXPO_PUBLIC_API_URL must be set for production builds.');
  }

  const host = getDevHost();
  if (!host) {
    throw new Error('Unable to determine the development host for the backend API.');
  }

  return `http://${host}:${backendPort}/api`;
};

export const resolveRealtimeUrl = () => {
  const configuredUrl = process.env.EXPO_PUBLIC_REALTIME_URL?.trim();
  if (configuredUrl) {
    return configuredUrl;
  }

  const apiUrl = resolveApiBaseUrl();
  return apiUrl.replace(/\/api\/?$/, '');
};
