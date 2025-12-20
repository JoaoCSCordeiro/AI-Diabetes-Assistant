import React, { useState, useEffect } from 'react';
import { Reminder, ReminderPayload } from '../../types/reminder';
import { reminderService } from '../../services/reminderService';

interface ReminderFormProps {
  existingReminder?: Reminder | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ReminderForm: React.FC<ReminderFormProps> = ({
  existingReminder,
  onSuccess,
  onCancel,
}) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingReminder) {
      setTitle(existingReminder.title);
      // Backend sends "HH:MM:SS", input type="time" expects "HH:MM"
      // We take the first 5 characters if the format is HH:MM:SS
      const formattedTime = existingReminder.notification_time.slice(0, 5);
      setTime(formattedTime);
    } else {
      setTitle('');
      setTime('');
    }
  }, [existingReminder]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('O título é obrigatório.');
      return;
    }
    if (!time) {
      setError('A hora é obrigatória.');
      return;
    }

    const payload: ReminderPayload = {
      title,
      notification_time: time, // "HH:MM" is acceptable by backend
    };

    try {
      setLoading(true);
      if (existingReminder) {
        await reminderService.update(existingReminder.id, payload);
      } else {
        await reminderService.create(payload);
      }
      // Notifica o sistema global que houve alterações
      window.dispatchEvent(new Event('reminder-update'));
      onSuccess();
    } catch {
      setError('Falha ao guardar o lembrete. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg shadow-md border border-gray-100 space-y-6">
      <div className="border-b pb-4 mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          {existingReminder ? 'Editar Lembrete' : 'Novo Lembrete'}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Defina os detalhes do seu lembrete abaixo.
        </p>
      </div>
      
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded border border-red-200">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 transition-colors"
            placeholder="Ex: Tomar medicação"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Hora</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 transition-colors"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {loading ? 'A guardar...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
};
