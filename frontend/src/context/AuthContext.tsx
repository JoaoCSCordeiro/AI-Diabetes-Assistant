import React, { createContext, useState, useEffect, useContext, useCallback } from 'react'
import type { AuthContextValue, AuthProviderProps } from '../types/auth'
import type { LoginResponse, User } from '../types/api'

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('authToken'))
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const logout = useCallback(() => {
    localStorage.removeItem('authToken')
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    if (token) {
      setLoading(true)
      async function fetchMe() {
        try {
          const res = await fetch('/api/me/', {
            headers: { Authorization: `Bearer ${token}` },
          })
          if (!res.ok) {
            logout()
            throw new Error('Session expired. Please log in again.')
          }
          const userData: User = await res.json()
          setUser(userData)
        } catch (e) {
          const msg = e instanceof Error ? e.message : 'Unknown error'
          setError(msg)
        } finally {
          setLoading(false)
        }
      }
      fetchMe()
    } else {
      setLoading(false)
    }
  }, [token, logout])

  const login = async (username: string, password: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (!res.ok) {
        const errorData = await res.text()
        throw new Error(errorData || 'Login failed')
      }
      const data: LoginResponse = await res.json()
      localStorage.setItem('authToken', data.access)
      setToken(data.access)
      setUser(data.user)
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
      const res = await fetch('/api/register/', {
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
    token,
    loading,
    error,
    login,
    logout,
    register,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
