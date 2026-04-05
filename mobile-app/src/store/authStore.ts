import {create} from 'zustand';

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  authenticated: boolean;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  authenticated: false,
  setTokens: (accessToken, refreshToken) =>
    set({
      accessToken,
      refreshToken,
      authenticated: true,
    }),
  clearAuth: () =>
    set({
      accessToken: null,
      refreshToken: null,
      authenticated: false,
    }),
}));
