import axios from 'axios';
import {refreshToken} from './auth';
import {API_BASE_URL} from '@/config/api';
import {useAuthStore} from '@/store/authStore';

export type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
};

export class ApiBusinessError extends Error {
  code: number;
  response?: {data?: ApiResponse<unknown>};

  constructor(code: number, message: string, response?: {data?: ApiResponse<unknown>}) {
    super(message);
    this.code = code;
    this.response = response;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

let refreshingPromise: Promise<string | null> | null = null;

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const responseData = response.data as ApiResponse<unknown> | undefined;
    if (responseData && typeof responseData.code === 'number' && responseData.code !== 200) {
      return Promise.reject(new ApiBusinessError(responseData.code, responseData.message, {data: responseData}));
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const refreshTokenValue = useAuthStore.getState().refreshToken;
    const unauthorized = error.response?.status === 401 || error.response?.data?.code === 4002;

    if (unauthorized && refreshTokenValue && !originalRequest?._retry) {
      originalRequest._retry = true;
      try {
        refreshingPromise =
          refreshingPromise ??
          refreshToken(refreshTokenValue)
            .then((result) => {
              useAuthStore.getState().setTokens(result.accessToken, result.refreshToken);
              return result.accessToken;
            })
            .catch(() => {
              useAuthStore.getState().clearAuth();
              return null;
            })
            .finally(() => {
              refreshingPromise = null;
            });

        const newAccessToken = await refreshingPromise;
        if (newAccessToken) {
          originalRequest.headers = originalRequest.headers ?? {};
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        useAuthStore.getState().clearAuth();
        return Promise.reject(refreshError);
      }
    }

    if (unauthorized) {
      useAuthStore.getState().clearAuth();
    }
    return Promise.reject(error);
  },
);
