export interface Reminder {
  id: number;
  user_id: number;
  title: string;
  notification_time: string; // Format "HH:MM:SS"
  created_at: string; // ISO String
  updated_at: string; // ISO String
}

export interface ReminderPayload {
  title: string;
  notification_time: string; // Accepts "HH:MM" or "HH:MM:SS"
}
