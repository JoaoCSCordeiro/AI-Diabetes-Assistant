export interface User {
  id: number
  username: string
  email: string
  bio?: string
}

export interface Definition {
  term: string
  explanation: string
}

export interface LoginResponse {
  access: string
  user?: User
}

export interface ChatResponse {
  reply: string
}

export interface Profile {
  diabetes_type: string | null
  insulin_routine: string | null
  health_goals: string | null
}