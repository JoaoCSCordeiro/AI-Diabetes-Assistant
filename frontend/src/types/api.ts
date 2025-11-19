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

export interface BloodSugarLog {
  id: number;
  user_id: number;
  value: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  meal_time: 'before' | 'after';
  timestamp: string;
}

export interface BloodSugarPattern {
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  meal_time: 'before' | 'after';
  avg_value: number;
  min_value: number;
  max_value: number;
}
export interface Trophy {
  code: string
  name: string
  description: string
  requirement: string
  threshold: number
}

export interface UserTrophy {
  code: string
  name: string
  description: string
  awarded_at: string
}

export interface ProgressItem {
  code: string
  name: string
  description: string
  requirement: string
  threshold: number
  current: number
  completed: boolean
}


