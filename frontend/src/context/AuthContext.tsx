import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { authService } from '../services/authService';
import { ProfileService } from '../services/ProfileService';
import type { AuthContextValue, AuthProviderProps, User } from '../types/auth';
import type { Profile } from '../types/api';

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    localStorage.getItem('accessToken'),
  );
  const [refreshToken, setRefreshToken] = useState<string | null>(() =>
    localStorage.getItem('refreshToken'),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearStorage = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }, []);

  const saveTokens = useCallback(({ access, refresh }: { access?: string; refresh?: string }) => {
    if (access) {
      localStorage.setItem('accessToken', access);
      setAccessToken(access);
    }
    if (refresh) {
      localStorage.setItem('refreshToken', refresh);
      setRefreshToken(refresh);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // ignore network errors during logout
    }
    clearStorage();
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setProfile(null);
  }, [refreshToken, clearStorage]);

  const refreshAccess = useCallback(async () => {
    if (!refreshToken) return null;
    try {
      const data = await authService.refreshToken(refreshToken);
      if (data && data.access) {
        saveTokens({ access: data.access });
        return data.access;
      }
    } catch {
      // Ignore refresh failures; caller will handle logout
    }
    await logout();
    return null;
  }, [refreshToken, saveTokens, logout]);

  const loadUserAndProfile = useCallback(
    async (tokenToUse: string) => {
      const profileService = new ProfileService(tokenToUse);
      const [me, prof] = await Promise.all([
        authService.getUser(tokenToUse),
        profileService.getProfile(),
      ]);
      setUser(me);
      setProfile(prof);
    },
    [],
  );

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      setError(null);
      let tokenToUse = accessToken || localStorage.getItem('accessToken');

      if (!tokenToUse && refreshToken) {
        tokenToUse = await refreshAccess();
      }

      if (!tokenToUse) {
        if (mounted) await logout();
        if (mounted) setLoading(false);
        return;
      }

      try {
        await loadUserAndProfile(tokenToUse);
      } catch {
        const newAccess = await refreshAccess();
        if (newAccess) {
          try {
            await loadUserAndProfile(newAccess);
          } catch (err) {
            if (mounted && err instanceof Error) setError(err.message);
          }
        } else if (mounted) {
          await logout();
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [accessToken, refreshToken, refreshAccess, logout, loadUserAndProfile]);

  const login = useCallback(
    async (username: string, password: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await authService.login(username, password);
        saveTokens({ access: data.access, refresh: data.refresh });
        await loadUserAndProfile(data.access);
      } catch (e) {
        if (e instanceof Error) setError(e.message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [saveTokens, loadUserAndProfile],
  );

  const loginWithGoogle = useCallback(
    async (idToken: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await authService.loginWithGoogle(idToken);
        saveTokens({ access: data.access, refresh: data.refresh });
        await loadUserAndProfile(data.access);
      } catch (e) {
        if (e instanceof Error) setError(e.message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [saveTokens, loadUserAndProfile],
  );

  const register = useCallback(
    async (username: string, password: string, email: string, password_confirm?: string) => {
      setLoading(true);
      setError(null);
      try {
        return await authService.register(username, password, email, password_confirm || '');
      } catch (e) {
        if (e instanceof Error) setError(e.message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const fetchWithAuth = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      let tokenToUse = localStorage.getItem('accessToken') || accessToken;
      const withAuth = (tokenValue: string) =>
        fetch(
          input,
          Object.assign({}, init, {
            headers: Object.assign({}, init.headers || {}, {
              Authorization: `Bearer ${tokenValue}`,
            }),
          }),
        );

      if (!tokenToUse) {
        tokenToUse = await refreshAccess();
        if (!tokenToUse) throw new Error('No authentication token available');
      }

      let res = await withAuth(tokenToUse);
      if (res.status === 401 || res.status === 403) {
        const newAccess = await refreshAccess();
        if (newAccess) {
          res = await withAuth(newAccess);
        }
      }
      return res;
    },
    [accessToken, refreshAccess],
  );

  const refreshProfile = useCallback(async () => {
    const tokenToUse = accessToken || (await refreshAccess());
    if (!tokenToUse) throw new Error('No authentication token available');
    const service = new ProfileService(tokenToUse);
    const data = await service.getProfile();
    setProfile(data);
    return data;
  }, [accessToken, refreshAccess]);

  const value: AuthContextValue = {
    user,
    profile,
    accessToken,
    token: accessToken,
    refreshToken,
    loading,
    error,
    login,
    loginWithGoogle,
    logout,
    register,
    fetchWithAuth,
    refreshAccess,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
