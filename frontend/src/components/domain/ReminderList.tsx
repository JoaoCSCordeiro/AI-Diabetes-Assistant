import React, { useEffect, useState } from 'react';
import { Pencil, Trash2, Clock, Bell } from 'lucide-react';
import { Reminder } from '../../types/reminder';
import { reminderService } from '../../services/reminderService';

interface ReminderListProps {
  onEdit: (reminder: Reminder) => void;
}

export const ReminderList: React.FC<ReminderListProps> = ({ onEdit }) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const data = await reminderService.getAll();
      setReminders(data);
      setError(null);
    } catch {
      setError('Não foi possível carregar os lembretes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Tem a certeza que deseja eliminar este lembrete?')) return;
    try {
      await reminderService.delete(id);
      setReminders(reminders.filter((r) => r.id !== id));
      // Notifica o sistema global que houve alterações
      window.dispatchEvent(new Event('reminder-update'));
    } catch {
      alert('Falha ao eliminar o lembrete.');
    }
  };

  const formatTime = (timeString: string) => {
    // Backend sends "HH:MM:SS", we want "HH:MM"
    return timeString.slice(0, 5);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8 text-gray-500">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-500 mr-2"></div>
        Carregando lembretes...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-600 bg-red-50 rounded-md border border-red-200">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
        <Bell className="w-5 h-5" />
        Os meus Lembretes
      </h2>
      
      {reminders.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <Bell className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">Sem lembretes definidos</p>
          <p className="text-sm text-gray-400">Adicione um novo lembrete para começar.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reminders.map((reminder) => (
            <li
              key={reminder.id}
              className="group flex items-center justify-between p-4 bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex-1 min-w-0 mr-4">
                <h3 className="font-semibold text-gray-900 truncate">
                  {reminder.title}
                </h3>
              </div>
              
              <div className="flex items-center gap-4 shrink-0">
                <div className="flex items-center text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded">
                  <Clock className="w-3 h-3 mr-1.5" />
                  <span className="font-medium font-mono">
                    {formatTime(reminder.notification_time)}
                  </span>
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onEdit(reminder)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                    title="Editar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(reminder.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
