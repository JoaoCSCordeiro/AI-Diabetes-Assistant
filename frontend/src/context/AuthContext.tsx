import React, { createContext, useState, useEffect, useContext, useCallback } from 'react'
import type { AuthContextValue, AuthProviderProps } from '../types/auth'
import type { LoginResponse, User, Profile } from '../types/api'
import { ProfileService } from '../services/ProfileService'

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('authToken'))
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const logout = useCallback(() => {
    localStorage.removeItem('authToken')
    setToken(null)
    setUser(null)
    setProfile(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (token) {
      try {
        const profileService = new ProfileService(token);
        const profileData = await profileService.getProfile();
        setProfile(profileData);
      } catch (e) {
        console.error("Failed to refresh profile:", e);
      }
    }
  }, [token]);

  useEffect(() => {
    async function fetchUserData(authToken: string) {
      setLoading(true)
      try {
        const profileService = new ProfileService(authToken)
        const [userRes, profileRes] = await Promise.all([
          fetch('/api/getUser', { headers: { Authorization: `Bearer ${authToken}` } }),
          profileService.getProfile(),
        ])

        if (!userRes.ok || !profileRes) {
          logout()
          throw new Error('Sessão expirada. Por favor inicie sessão novamente.')
        }

        const userData: User = await userRes.json()
        setUser(userData)
        setProfile(profileRes)
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchUserData(token)
    } else {
      setLoading(false)
    }
  }, [token, logout])

  const login = async (username: string, password: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (!res.ok) {
        if (res.status === 403) {
          throw new Error('Credenciais erradas')
        }
        const errorData = await res.text()
        throw new Error(errorData || 'Falha no login')
      }
      const data: LoginResponse = await res.json()
      localStorage.setItem('authToken', data.access)
      setToken(data.access)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

  const register = async (username: string, password: string, email: string): Promise<User> => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email }),
      })
      if (!res.ok) {
        const errorData = await res.text()
        throw new Error(errorData || 'Registration failed')
      }
      return (await res.json()) as User
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }

  const value: AuthContextValue = {
    user,
    profile,
    token,
    loading,
    error,
    login,
    logout,
    register,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
