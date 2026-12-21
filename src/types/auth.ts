import type { Access } from '@/types/access';
import type { CategorizedDevice } from '@/types/categorized-device';

export interface User {
  id: string;
  name: string;
  username: string | null;
  email: string;
  telp_number: string;
  role: string;
  role_literal?: string;
  image_url: string;
  is_verified: boolean;
  is_blocked: boolean;
  is_google_user?: boolean;
}

export interface LoginRequest {
  email?: string;
  username?: string;
  password: string;
  client: string;
}

export interface LoginResponse {
  status: boolean;
  message: string;
  error?: string;
  data: {
    access_token: string;
    refresh_token: string;
    user: User;
    app: any | null;
    client: string;
    access?: Access;
    vehicles?: CategorizedDevice[] | null;
  };
}

export interface RefreshTokenResponse {
  status: boolean;
  message: string;
  data: {
    access_token: string;
    refresh_token: string;
    user?: User;
    access?: Access;
  };
}

export interface LogoutResponse {
  status: boolean;
  message: string;
}

export interface UserMeResponse {
  status: boolean;
  message: string;
  data: User;
}

// --- Signup ---
export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  username?: string;
  telp_number?: string;
}

export interface SignupResponse {
  status: boolean;
  message: string;
  data: User | string;
}

// --- Email verification ---
export interface SendVerificationEmailRequest {
  email: string;
}

export interface SendVerificationEmailResponse {
  status: boolean;
  message: string;
  data: null;
}

export interface VerifyEmailRequest {
  email: string;
  otp: string;
}

export interface VerifyEmailResponse {
  status: boolean;
  message: string;
  data: {
    email: string;
    is_verified: boolean;
  } | string;
}

// --- Password reset ---
export interface SendPasswordResetRequest {
  email: string;
}

export interface SendPasswordResetResponse {
  status: boolean;
  message: string;
  data: null;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  status: boolean;
  message: string;
  data: null;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  access: Access | null;
  isAuthenticated: boolean;
  pendingEmail: string | null;
  login: (token: string, user: User, refreshToken?: string, access?: Access | null) => void;
  setAccess: (access: Access | null) => void;
  logout: () => void;
  setUser: (user: User) => void;
  getToken: () => string | null;
  initialize: () => void;
  setPendingEmail: (email: string) => void;
  clearPendingEmail: () => void;
}
