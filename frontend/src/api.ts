import type { BloodSugarLog, BloodSugarPattern } from './types/api';

const API_BASE_URL = '/api'; // Adjust if your API is hosted elsewhere

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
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

export const addBloodSugarLog = async (log: Omit<BloodSugarLog, 'id' | 'user_id' | 'timestamp'>): Promise<BloodSugarLog> => {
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

export const updateBloodSugarLog = async (id: number, log: Partial<Omit<BloodSugarLog, 'id' | 'user_id' | 'timestamp'>>): Promise<BloodSugarLog> => {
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
