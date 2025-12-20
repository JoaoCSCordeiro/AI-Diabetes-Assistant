import React from 'react';
import { Bell, X } from 'lucide-react';
import { Reminder } from '../../types/reminder';

interface ReminderAlertProps {
  reminder: Reminder;
  onClose: () => void;
}

export const ReminderAlert: React.FC<ReminderAlertProps> = ({ reminder, onClose }) => {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        {/* Header */}
        <div className="bg-blue-600 p-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 animate-bounce" />
            <h3 className="font-bold text-lg">Lembrete</h3>
          </div>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white hover:bg-blue-700 rounded-full p-1 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 text-center">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">
            Chegou a hora
          </p>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 leading-tight">
            {reminder.title}
          </h2>
          <div className="mt-6 inline-block px-4 py-2 bg-gray-100 rounded-lg border border-gray-200">
            <p className="text-3xl font-mono font-medium text-gray-700">
              {reminder.notification_time.slice(0, 5)}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-all hover:shadow-md active:scale-[0.98]"
          >
            OK, Recebido
          </button>
        </div>
      </div>
    </div>
  );
};
