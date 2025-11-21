import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { authService } from '../services/authService';
import { AuthContextValue, AuthProviderProps, User } from '../types/auth';

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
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
  }, [refreshToken, clearStorage]);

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

  const refreshAccess = useCallback(async () => {
    if (!refreshToken) return null;
    try {
      const data = await authService.refreshToken(refreshToken);
      if (data && data.access) {
        saveTokens({ access: data.access });
        return data.access;
      }
      return null;
    } catch {
      return null;
    }
  }, [refreshToken, saveTokens]);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      setError(null);
      if (!accessToken && refreshToken) {
        // Try to refresh access token silently
        const newAccess = await refreshAccess();
        if (!newAccess) {
          // refresh failed => logout
          if (mounted) await logout();
          setLoading(false);
          return;
        }
      }

      if (accessToken || localStorage.getItem('accessToken')) {
        const tokenToUse = accessToken || localStorage.getItem('accessToken');
        if (tokenToUse) {
          try {
            try {
              const me = await authService.getUser(tokenToUse);
              if (mounted) setUser(me);
            } catch {
              // If failed, try refreshing
              const newAccess = await refreshAccess();
              if (newAccess) {
                const me = await authService.getUser(newAccess);
                if (mounted) setUser(me);
              } else {
                if (mounted) await logout();
              }
            }
          } catch (e) {
            if (mounted && e instanceof Error) setError(e.message);
          }
        }
      }
      if (mounted) setLoading(false);
    }
    init();
    return () => {
      mounted = false;
    };
  }, [accessToken, refreshToken, refreshAccess, logout]);

  const login = useCallback(
    async (username: string, password: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await authService.login(username, password);
        saveTokens({ access: data.access, refresh: data.refresh });

        const me = await authService.getUser(data.access);
        setUser(me);
      } catch (e) {
        if (e instanceof Error) setError(e.message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [saveTokens],
  );

  const register = useCallback(
    async (username: string, password: string, email: string, password_confirm: string) => {
      setLoading(true);
      setError(null);
      try {
        return await authService.register(username, password, email, password_confirm);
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
      const tokenToUse = localStorage.getItem('accessToken') || accessToken;
      const headers = Object.assign({}, init.headers || {}, {
        Authorization: `Bearer ${tokenToUse}`,
      });
      let res = await fetch(input, Object.assign({}, init, { headers }));
      if (res.status === 401 || res.status === 403) {
        const newAccess = await refreshAccess();
        if (newAccess) {
          const headers2 = Object.assign({}, init.headers || {}, {
            Authorization: `Bearer ${newAccess}`,
          });
          res = await fetch(input, Object.assign({}, init, { headers: headers2 }));
        }
      }
      return res;
    },
    [accessToken, refreshAccess],
  );

  const value: AuthContextValue = {
    user,
    accessToken,
    token: accessToken,
    refreshToken,
    loading,
    error,
    login,
    logout,
    register,
    fetchWithAuth,
    refreshAccess,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
