import type { Profile, User } from './api';
export type { User };

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  password: string;
  email: string;
  password_confirm?: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
}

export interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  accessToken: string | null;
  token: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<void>;
   loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (
    username: string,
    password: string,
    email: string,
    password_confirm?: string,
  ) => Promise<User>;
  fetchWithAuth: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  refreshAccess: () => Promise<string | null>;
  refreshProfile: () => Promise<Profile>;
}

export interface AuthProviderProps {
  children: React.ReactNode;
}

export interface ValidationErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}
