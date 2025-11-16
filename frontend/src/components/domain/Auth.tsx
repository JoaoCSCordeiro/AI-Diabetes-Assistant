import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function Auth() {
  const { user, login, register, logout, loading: authLoading } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [componentError, setComponentError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setComponentError(null)

    try {
      if (mode === 'login') {
        await login(username, password)
      } else {
        await register(username, password, email)
        setMode('login')
        alert('Registration successful! Please log in.')
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error'
      setComponentError(msg)
    }
  }

  if (user) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-2xl font-semibold">Welcome, {user.username}!</h1>
        <p className="text-slate-600">You are logged in as {user.email}.</p>
        <button onClick={logout} className="mt-4 w-full rounded-md bg-slate-600 px-4 py-2 text-white hover:bg-slate-700">
          Logout
        </button>
      </div>
    )
  }

  if (authLoading && !user) {
    return (
      <div className="flex justify-center mt-4">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    )
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">{mode === 'login' ? 'Login' : 'Register'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
          className="w-full rounded-md border px-3 py-2"
          required
        />
        {mode === 'register' && (
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            className="w-full rounded-md border px-3 py-2"
            required
          />
        )}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
          className="w-full rounded-md border px-3 py-2"
          required
        />
        <button type="submit" disabled={authLoading} className="w-full rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50">
          {authLoading ? 'Processing...' : mode === 'login' ? 'Login' : 'Register'}
        </button>
      </form>
      {componentError && (
        <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">{componentError}</div>
      )}
      <div className="mt-4 text-center">
        <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-sm text-slate-600 hover:underline">
          {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
        </button>
      </div>
    </div>
  )
}
