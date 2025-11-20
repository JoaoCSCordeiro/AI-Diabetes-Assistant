import type { User, Profile } from './api'

export interface AuthContextValue {
  user: User | null
  profile: Profile | null
  token: string | null
  loading: boolean
  error: string | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  register: (username: string, password: string, email: string) => Promise<User>
  refreshProfile: () => Promise<void>
}

export interface AuthProviderProps {
  children: React.ReactNode
}
