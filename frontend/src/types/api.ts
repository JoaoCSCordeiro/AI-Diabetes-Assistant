export interface User {
  id: number;
  username: string;
  email: string;
  bio?: string;
}

export interface Definition {
  term: string;
  explanation: string;
}

export interface LoginResponse {
  access: string;
  user?: User;
}

export interface ChatResponse {
  reply: string;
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

export type BloodSugarLogInput = Pick<BloodSugarLog, 'value' | 'meal_type' | 'meal_time'>;

export interface HealthGoal {
  category: string;
  other_text: string | null;
}

export interface Profile {
  diabetes_type: string | null;
  insulin_routine: string | null;
  health_goals: HealthGoal[];
  birth_date: string | null;
  age: number | null;
  gender: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  date_of_diagnosis: string | null;
  activity_level: string | null;
  other_medications: string | null;
  other_health_conditions: string | null;
  critical_high_threshold: number;
  critical_low_threshold: number;
  diabetes_tip?: string | null;
}

export interface Trophy {
  code: string;
  name: string;
  description: string;
  requirement: string;
  threshold: number;
}

export interface UserTrophy {
  code: string;
  name: string;
  description: string;
  awarded_at: string;
}

export interface ProgressItem {
  code: string;
  name: string;
  description: string;
  requirement: string;
  threshold: number;
  current: number;
  completed: boolean;
}

export interface TrophyAward {
  trophy: string;
  name: string;
  awarded_at: string;
}

export interface GamificationEventResponse {
  awarded: TrophyAward[];
}

export interface BloodSugarLogResponse {
  log: BloodSugarLog;
  awarded: TrophyAward[];
}

export type InsulinType =
  | 'rapid_acting'
  | 'short_acting'
  | 'intermediate_acting'
  | 'long_acting'
  | 'ultra_long_acting'
  | 'premixed'
  | 'other';

export interface InsulinLog {
  id: number;
  user_id: number;
  insulin_type: InsulinType;
  insulin_type_display: string;
  insulin_type_other?: string | null;
  dosage: number;
  timestamp: string;
  created_at: string;
  updated_at: string;
}

export type InsulinLogInput = {
  insulin_type: InsulinType;
  dosage: number;
  timestamp?: string;
  insulin_type_other?: string;
};

export interface InsulinLogResponse {
  message: string;
  log: InsulinLog;
  awarded: TrophyAward[];
}

const API_BASE_URL = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const getBloodSugarLogs = async (): Promise<BloodSugarLog[]> => {
  const response = await fetch(`${API_BASE_URL}/blood-sugar-logs/`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch blood sugar logs');
  }
  return response.json();
};

export const addBloodSugarLog = async (log: BloodSugarLogInput): Promise<BloodSugarLogResponse> => {
  const response = await fetch(`${API_BASE_URL}/blood-sugar-logs/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(log),
  });
  if (!response.ok) {
    throw new Error('Failed to add blood sugar log');
  }
  return response.json();
};

export const updateBloodSugarLog = async (
  id: number,
  log: Partial<BloodSugarLogInput>,
): Promise<BloodSugarLog> => {
  const response = await fetch(`${API_BASE_URL}/blood-sugar-logs/${id}/`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(log),
  });
  if (!response.ok) {
    throw new Error('Failed to update blood sugar log');
  }
  return response.json();
};

export const deleteBloodSugarLog = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/blood-sugar-logs/${id}/`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to delete blood sugar log');
  }
};

export const getBloodSugarPatterns = async (): Promise<BloodSugarPattern[]> => {
  const response = await fetch(`${API_BASE_URL}/blood-sugar-patterns/`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch blood sugar patterns');
  }
  return response.json();
};

export const getInsulinLogs = async (): Promise<InsulinLog[]> => {
  const response = await fetch(`${API_BASE_URL}/insulin-logs/`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to fetch insulin logs');
  }
  return response.json();
};

export const addInsulinLog = async (log: InsulinLogInput): Promise<InsulinLogResponse> => {
  const response = await fetch(`${API_BASE_URL}/insulin-logs/`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(log),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to add insulin log' }));
    throw new Error(errorData.error || 'Failed to add insulin log');
  }
  return response.json();
};

export const updateInsulinLog = async (
  id: number,
  log: Partial<InsulinLogInput>,
): Promise<InsulinLogResponse> => {
  const response = await fetch(`${API_BASE_URL}/insulin-logs/${id}/`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(log),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to update insulin log' }));
    throw new Error(errorData.error || 'Failed to update insulin log');
  }
  return response.json();
};

export const deleteInsulinLog = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/insulin-logs/${id}/`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error('Failed to delete insulin log');
  }
};

export const recordGamificationEvent = async (
  event: string,
  payload?: Record<string, unknown>,
): Promise<GamificationEventResponse> => {
  const response = await fetch(`${API_BASE_URL}/gamification/event`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ event, payload }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to record gamification event');
  }

  return response.json();
};
