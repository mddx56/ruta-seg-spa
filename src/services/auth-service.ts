import api from './api';
import { LoginRequest, LoginResponse, LogoutResponse, RefreshTokenResponse } from '@/types/auth';

const isEmail = (value: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

export const authService = {
  /**
   * Login user with email/username and password.
   * Automatically detects whether `identifier` is an email or username.
   */
  async login(identifier: string, password: string): Promise<LoginResponse> {
    const payload: LoginRequest = { password };

    if (isEmail(identifier)) {
      payload.email = identifier;
    } else {
      payload.username = identifier;
    }

    const response = await api.post<LoginResponse>('/auth/login', payload);
    return response.data;
  },

  /**
   * Logout user
   */
  async logout(): Promise<LogoutResponse> {
    const response = await api.post<LogoutResponse>('/auth/logout');
    return response.data;
  },

  /**
   * Refresh auth token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await api.post<RefreshTokenResponse>('/auth/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  },
};
