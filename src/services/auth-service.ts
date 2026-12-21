import api from './api';
import { CLIENT_WEB } from '@/lib/permissions';
import {
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  RefreshTokenResponse,
  SignupRequest,
  SignupResponse,
  SendVerificationEmailResponse,
  VerifyEmailResponse,
  SendPasswordResetResponse,
  ResetPasswordResponse,
} from '@/types/auth';

const isEmail = (value: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

export const authService = {
  /**
   * Login user with email/username and password.
   * Automatically detects whether `identifier` is an email or username.
   */
  async login(identifier: string, password: string): Promise<LoginResponse> {
    const payload: LoginRequest = { password, client: CLIENT_WEB };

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

  async getSessions(): Promise<{ data: { active_sessions: number; last_login_at: string | null } }> {
    const response = await api.get('/auth/sessions');
    return response.data;
  },

  async logoutOtherSessions(refreshToken: string): Promise<void> {
    await api.delete('/auth/sessions/others', { data: { refresh_token: refreshToken } });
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

  async signup(payload: SignupRequest): Promise<SignupResponse> {
    const response = await api.post<SignupResponse>('/auth/signup', payload);
    return response.data;
  },

  async sendVerificationEmail(email: string): Promise<SendVerificationEmailResponse> {
    const response = await api.post<SendVerificationEmailResponse>('/auth/send-verification-email', { email });
    return response.data;
  },

  async verifyEmail(email: string, otp: string): Promise<VerifyEmailResponse> {
    const response = await api.post<VerifyEmailResponse>('/auth/verify-email', { email, otp });
    return response.data;
  },

  async sendPasswordReset(email: string): Promise<SendPasswordResetResponse> {
    const response = await api.post<SendPasswordResetResponse>('/auth/send-password-reset', { email });
    return response.data;
  },

  async resetPassword(token: string, new_password: string): Promise<ResetPasswordResponse> {
    const response = await api.post<ResetPasswordResponse>('/auth/reset-password', { token, new_password });
    return response.data;
  },
};
