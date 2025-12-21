import React, { useEffect, useState, useCallback } from 'react';
import { Reminder } from '../../types/reminder';
import { reminderService } from '../../services/reminderService';
import { useNotificationChecker } from '../../hooks/useNotificationChecker';
import { useAuth } from '../../context/AuthContext';
import { ReminderAlert } from '../common/ReminderAlert';

export const GlobalNotificationManager: React.FC = () => {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activeReminder, setActiveReminder] = useState<Reminder | null>(null);

  const fetchReminders = useCallback(async () => {
    if (!user) {
      setReminders([]);
      return;
    }

    try {
      const data = await reminderService.getAll();
      setReminders(data);
    } catch {
      console.warn('Failed to load reminders for notifications');
    }
  }, [user]);

  useEffect(() => {
    fetchReminders();

    // Listener para atualizações manuais (criação/edição/remoção)
    const handleUpdate = () => {
      fetchReminders();
    };

    window.addEventListener('reminder-update', handleUpdate);
    
    // Polling periódico (backup)
    const intervalId = setInterval(fetchReminders, 5 * 60 * 1000);
    
    return () => {
      window.removeEventListener('reminder-update', handleUpdate);
      clearInterval(intervalId);
    };
  }, [fetchReminders]);

  // Ativa o verificador de notificações e define o callback para abrir o popup
  useNotificationChecker(reminders, (reminder) => {
    setActiveReminder(reminder);
  });

  return (
    <>
      {activeReminder && (
        <ReminderAlert 
          reminder={activeReminder} 
          onClose={() => setActiveReminder(null)} 
        />
      )}
    </>
  );
};
