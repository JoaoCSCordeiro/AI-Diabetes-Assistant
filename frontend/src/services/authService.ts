import { AuthResponse } from '../types/auth';
import { User } from '../types/api';

const API_BASE = '/api';

export const authService = {
  async login(username: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const rawText = await res.text();
      let parsed: any = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        // ignore JSON parsing errors
      }

      const detail = parsed && typeof parsed === 'object'
        ? parsed.detail || parsed.error || parsed.message
        : null;

      const isAuthFailure = res.status === 401 || res.status === 403;
      const fallbackMessage = isAuthFailure
        ? 'Credenciais incorretas. Confirme o utilizador e a palavra-passe.'
        : 'Falha no login. Tente novamente.';

      const serverMessage =
        typeof detail === 'string'
          ? detail
          : !parsed && rawText && !rawText.trim().startsWith('{')
            ? rawText
            : null;

      throw new Error(serverMessage || fallbackMessage);
    }

    return res.json();
  },

  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: idToken }),
    });

    if (!res.ok) {
      const rawText = await res.text();
      throw new Error(rawText || 'Falha no login com Google');
    }

    return res.json();
  },

  async register(
    username: string,
    password: string,
    email: string,
    password_confirm: string,
  ): Promise<User> {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, password_confirm, email }),
    });

    if (!res.ok) {
      const errorData = await res.text();
      throw new Error(errorData || 'Registration failed');
    }

    return res.json();
  },

  async logout(refreshToken: string): Promise<void> {
    if (!refreshToken) return;
    try {
      await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });
    } catch {
      // Ignore network errors during logout
    }
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse | null> {
    try {
      const res = await fetch(`${API_BASE}/token/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  },

  async getUser(token: string): Promise<User> {
    const res = await fetch(`${API_BASE}/getUser`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
  },

  async requestPasswordReset(email: string): Promise<any> {
    // Note: Standardizing on /api prefix. Ensure backend supports this or proxy is configured.
    const res = await fetch(`${API_BASE}/password/reset/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || 'Failed to send reset email.');
    }

    return data;
  },

  async confirmPasswordReset(uidb64: string, token: string, newPassword: string): Promise<any> {
    const res = await fetch(`${API_BASE}/password/reset/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uidb64, token, new_password: newPassword }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || 'Failed to reset password.');
    }

    return data;
  },
};
