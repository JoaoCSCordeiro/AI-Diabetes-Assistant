import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('authToken'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (token) {
      setLoading(true);
      async function fetchMe() {
        try {
          const res = await fetch('/api/getUser', {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (!res.ok) {
            logout(); // Token is invalid or expired
            throw new Error('Sessão expirada. Por favor inicie sessão novamente.');
          }
          const userData = await res.json();
          setUser(userData);
        } catch (e) {
          setError(e.message);
        } finally {
          setLoading(false);
        }
      }
      fetchMe();
    } else {
      setLoading(false); // No token, not loading.
    }
  }, [token, logout]);

  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        // Map known backend responses to a friendlier message
        if (res.status === 403) {
          throw new Error('Credenciais erradas');
        }
        const errorData = await res.text();
        throw new Error(errorData || 'Falha no login');
      }
      const data = await res.json();
      // Backend returns only the token now
      localStorage.setItem('authToken', data.access);
      setToken(data.access);

      // Fetch user profile after obtaining the token
      const meRes = await fetch('/api/getUser', {
        headers: { 'Authorization': `Bearer ${data.access}` },
      });
      if (meRes.ok) {
        const me = await meRes.json();
        setUser(me);
      }
    } catch (e) {
      setError(e.message);
      throw e; // Re-throw to be caught in the component
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, password, email) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email }),
      });
      if (!res.ok) {
        const errorData = await res.text();
        throw new Error(errorData || 'Registration failed');
      }
      // Does not log in automatically, just returns the created user
      return await res.json();
    } catch (e) {
      setError(e.message);
      throw e; // Re-throw to be caught in the component
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    logout,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}