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
export interface HealthGoal {
  category: string
  other_text: string | null
}

export interface Profile {
  diabetes_type: string | null
  insulin_routine: string | null
  health_goals: HealthGoal[]
  birth_date: string | null
  age: number | null
  gender: string | null
  weight_kg: number | null
  height_cm: number | null
  date_of_diagnosis: string | null
  activity_level: string | null
  other_medications: string | null
  other_health_conditions: string | null
  critical_high_threshold: number
  critical_low_threshold: number
  diabetes_tip?: string | null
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
