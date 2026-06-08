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
  };
}

export interface RefreshTokenResponse {
  status: boolean;
  message: string;
  data: {
    access_token: string;
    refresh_token: string;
    user?: User;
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

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User, refreshToken?: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  getToken: () => string | null;
  initialize: () => void;
}
