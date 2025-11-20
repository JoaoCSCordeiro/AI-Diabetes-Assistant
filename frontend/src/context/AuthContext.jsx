import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refreshToken'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const clearStorage = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }, []);

  const logout = useCallback(async () => {
    // Attempt to blacklist refresh token on backend, but proceed to clear local state regardless
    try {
      if (refreshToken) {
        await fetch('/api/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken }),
        });
      }
    } catch (e) {
      // ignore network errors during logout
    }
    clearStorage();
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  }, [refreshToken, clearStorage]);

  const saveTokens = useCallback(({ access, refresh }) => {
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
      const res = await fetch('/api/token/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      // `data` should contain `access` per SimpleJWT
      if (data.access) {
        saveTokens({ access: data.access });
        return data.access;
      }
      return null;
    } catch (e) {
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
        try {
          const res = await fetch('/api/getUser', {
            headers: { Authorization: `Bearer ${tokenToUse}` },
          });
          if (!res.ok) {
            // Try refreshing once
            const newAccess = await refreshAccess();
            if (newAccess) {
              const retry = await fetch('/api/getUser', {
                headers: { Authorization: `Bearer ${newAccess}` },
              });
              if (retry.ok) {
                const me = await retry.json();
                if (mounted) setUser(me);
              } else {
                if (mounted) await logout();
              }
            } else {
              if (mounted) await logout();
            }
          } else {
            const me = await res.json();
            if (mounted) setUser(me);
          }
        } catch (e) {
          if (mounted) setError(e.message);
        }
      }
      if (mounted) setLoading(false);
    }
    init();
    return () => {
      mounted = false;
    };
  }, [accessToken, refreshToken, refreshAccess, logout]);

  const login = useCallback(async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        if (res.status === 403) throw new Error('Credenciais erradas');
        const errorText = await res.text();
        throw new Error(errorText || 'Falha no login');
      }
      const data = await res.json();
      // Expected { access, refresh }
      saveTokens({ access: data.access, refresh: data.refresh });

      // Fetch user profile
      const meRes = await fetch('/api/getUser', {
        headers: { Authorization: `Bearer ${data.access}` },
      });
      if (meRes.ok) {
        const me = await meRes.json();
        setUser(me);
      }
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [saveTokens]);

  const register = useCallback(async (username, password, email, password_confirm) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, password_confirm, email }),
      });
      if (!res.ok) {
        const errorData = await res.text();
        throw new Error(errorData || 'Registration failed');
      }
      return await res.json();
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  // helper to perform authenticated fetch with automatic refresh
  const fetchWithAuth = useCallback(async (input, init = {}) => {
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
  }, [accessToken, refreshAccess]);

  const value = {
    user,
    accessToken,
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