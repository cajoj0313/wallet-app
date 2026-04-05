import {apiClient, ApiResponse} from './client';

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userInfo: {
    id: number;
    username: string;
    nickname: string;
  };
};

export async function login(payload: LoginRequest) {
  const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', payload);
  return response.data.data;
}

export async function refreshToken(refreshTokenValue: string) {
  const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/refresh', {
    refreshToken: refreshTokenValue,
  });
  return response.data.data;
}

export async function getMe() {
  const response = await apiClient.get<ApiResponse<LoginResponse['userInfo']>>('/auth/me');
  return response.data.data;
}

export async function logout(refreshTokenValue: string) {
  const response = await apiClient.post<ApiResponse<boolean>>('/auth/logout', {
    refreshToken: refreshTokenValue,
  });
  return response.data.data;
}
