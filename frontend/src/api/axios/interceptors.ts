import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import client from './client';
import secureStorage from '../../utils/secureStorage';
import { STORAGE_KEYS } from '../../constants/storage';
import { logger } from '../../utils/logger';
import { ENDPOINTS } from '../endpoints';

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (token) {
      prom.resolve(token);
    } else {
      prom.reject(error);
    }
  });
  failedQueue = [];
};

export const setupInterceptors = (
  axiosInstance: AxiosInstance,
  getAccessToken: () => string | null,
  onTokenRefreshed: (accessToken: string) => void,
  onAuthFailure: () => void
): void => {
  
  // 1. Request Interceptor: Attach Access Token from Zustand store state memory
  axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = getAccessToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  // 2. Response Interceptor: Manage Expired Tokens (401) dynamically
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest: any = error.config;
      
      // Strict AbortController suppression: do not log or run rotation for cancelled requests
      if (axios.isCancel(error) || error.code === 'ERR_CANCELED' || error.message === 'canceled') {
        return Promise.reject(error);
      }
      
      // If error is not 401 or has already been retried, bubble it up
      if (!error.response || error.response.status !== 401 || originalRequest._retry) {
        return Promise.reject(error);
      }

      // If the failing request was actually the refresh token endpoint, clear auth entirely
      if (originalRequest.url?.includes(ENDPOINTS.AUTH.REFRESH)) {
        onAuthFailure();
        return Promise.reject(error);
      }

      // If the failing request was a login attempt, don't try to refresh tokens, just bubble it up
      if (originalRequest.url?.includes(ENDPOINTS.AUTH.LOGIN)) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue the request until token rotation finishes
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(axiosInstance(originalRequest));
            },
            reject: (err: any) => {
              reject(err);
            },
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await secureStorage.get(STORAGE_KEYS.REFRESH_TOKEN);
        if (!refreshToken) {
          throw new Error('Refresh token is missing from SecureStore');
        }

        logger.info('[Interceptors] Attempting silent token rotation...');
        
        // Request token rotation using a bare axios call to avoid interceptor loops
        const response = await axios.post(`${axiosInstance.defaults.baseURL || ''}${ENDPOINTS.AUTH.REFRESH}`, { refreshToken });
        const { data } = response.data;
        
        // Fix token rotation payload shape (no data.tokens)
        const newAccessToken = data.accessToken;
        const newRefreshToken = data.refreshToken;

        // Persist rotated tokens
        await secureStorage.set(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
        onTokenRefreshed(newAccessToken);

        // Process queue with new active access token
        processQueue(null, newAccessToken);
        
        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        isRefreshing = false;
        
        return axiosInstance(originalRequest);
      } catch (refreshError: any) {
        // Suppress cancellation logs here too if the refresh request itself got cancelled
        if (!axios.isCancel(refreshError) && refreshError.code !== 'ERR_CANCELED') {
          logger.warn(`[Interceptors] Silent token rotation failed, triggering force logout: ${refreshError.message}`);
        }
        processQueue(refreshError, null);
        isRefreshing = false;
        onAuthFailure();
        return Promise.reject(refreshError);
      }
    }
  );
};

export default setupInterceptors;
