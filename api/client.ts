import { create, isAxiosError, type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { resolveApiBaseUrl } from '../utils/runtimeUrls';

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const apiBaseUrl = resolveApiBaseUrl();

export const apiRootUrl = apiBaseUrl.replace(/\/api\/?$/, '');

export const apiClient = create({
  baseURL: apiBaseUrl,
  timeout: 10000,
  withCredentials: true,
});

const isAuthEndpoint = (url = '') =>
  ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'].some((endpoint) =>
    url.includes(endpoint)
  );

const toApiError = (error: unknown) => {
  if (!isAxiosError(error)) {
    return error instanceof Error ? error : new Error('Something went wrong.');
  }

  const payload = error.response?.data as
    | {
        error?: {
          details?: {
            fieldErrors?: Record<string, string[] | undefined>;
            formErrors?: string[];
          };
          message?: string;
        };
      }
    | undefined;

  const fieldErrors = payload?.error?.details?.fieldErrors;
  const firstFieldError = fieldErrors
    ? Object.entries(fieldErrors).find(([, messages]) => messages?.length)
    : undefined;
  const firstFormError = payload?.error?.details?.formErrors?.[0];

  if (firstFieldError?.[1]?.[0]) {
    return new Error(firstFieldError[1][0]);
  }

  return new Error(firstFormError ?? payload?.error?.message ?? error.message);
};

let refreshPromise: Promise<void> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        refreshPromise ??= apiClient
          .post('/auth/refresh')
          .then(() => undefined)
          .finally(() => {
            refreshPromise = null;
          });

        await refreshPromise;
        return apiClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(toApiError(refreshError));
      }
    }

    return Promise.reject(toApiError(error));
  }
);
