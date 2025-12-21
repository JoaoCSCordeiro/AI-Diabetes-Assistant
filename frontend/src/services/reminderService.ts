import { Reminder, ReminderPayload } from '../types/reminder';

const API_BASE = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const reminderService = {
  async getAll(): Promise<Reminder[]> {
    const response = await fetch(`${API_BASE}/reminders`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to fetch reminders');
    }
    return response.json();
  },

  async getById(id: number): Promise<Reminder> {
    const response = await fetch(`${API_BASE}/reminders/${id}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to fetch reminder');
    }
    return response.json();
  },

  async create(payload: ReminderPayload): Promise<Reminder> {
    const response = await fetch(`${API_BASE}/reminders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error('Failed to create reminder');
    }
    return response.json();
  },

  async update(id: number, payload: Partial<ReminderPayload>): Promise<Reminder> {
    const response = await fetch(`${API_BASE}/reminders/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error('Failed to update reminder');
    }
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE}/reminders/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to delete reminder');
    }
  },
};
