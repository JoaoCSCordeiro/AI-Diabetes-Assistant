import type { User } from './api'

export interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  error: string | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  register: (username: string, password: string, email: string) => Promise<User>
}

export interface AuthProviderProps {
  children: React.ReactNode
}
