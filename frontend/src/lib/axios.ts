import axios, { AxiosHeaders } from 'axios';
import { toast } from 'sonner';
import { env } from '@/config/env';
import { isTokenExpired } from '@/lib/jwt';
import { queryClient } from '@/lib/queryClient';
import { store } from '@/store';
import { clearSession } from '@/store/slices/authSlice';

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20_000,
});

let lastUnauthorizedToastAt = 0;

function handleAuthExpiry(message: string) {
  const wasAuthenticated = store.getState().auth.isAuthenticated;
  store.dispatch(clearSession());
  queryClient.clear();

  const now = Date.now();
  if (wasAuthenticated && now - lastUnauthorizedToastAt > 3000) {
    lastUnauthorizedToastAt = now;
    toast.error(message);
  }
}

apiClient.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isPublicAuthRoute = url.includes('/users/auth/');

    if (config.data instanceof FormData) {
      if (config.headers instanceof AxiosHeaders) {
        config.headers.delete('Content-Type');
      } else if (config.headers) {
        delete config.headers['Content-Type'];
      }
    }

    if (!isPublicAuthRoute) {
      const token = store.getState().auth.token;
      if (token) {
        if (isTokenExpired(token)) {
          handleAuthExpiry('Your session expired. Please sign in again.');
          return Promise.reject(
            new axios.Cancel('JWT token expired before request was dispatched.')
          );
        }

        if (config.headers instanceof AxiosHeaders) {
          config.headers.set('Authorization', `Bearer ${token}`);
        } else {
          config.headers = AxiosHeaders.from(config.headers);
          config.headers.set('Authorization', `Bearer ${token}`);
        }
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/users/auth/')) {
        handleAuthExpiry('Session unauthorized or expired. Please sign in again.');
      }
    }
    return Promise.reject(error);
  }
);

