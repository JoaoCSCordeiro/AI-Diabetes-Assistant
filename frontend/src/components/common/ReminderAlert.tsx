import React from 'react';
import { Bell, X } from 'lucide-react';
import { Reminder } from '../../types/reminder';

interface ReminderAlertProps {
  reminder: Reminder;
  onClose: () => void;
}

export const ReminderAlert: React.FC<ReminderAlertProps> = ({ reminder, onClose }) => {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100 border border-gray-100">
        
        {/* Header Minimalista */}
        <div className="absolute top-4 right-4">
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1.5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="pt-10 pb-8 px-8 text-center flex flex-col items-center">
          <div className="bg-gray-100 p-4 rounded-full mb-6">
            <Bell className="w-8 h-8 text-gray-900 animate-pulse" />
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Chegou a hora
          </h2>
          
          <p className="text-gray-500 text-sm mb-6 px-4">
            {reminder.title}
          </p>

          <div className="mb-8">
            <span className="text-5xl font-bold text-gray-900 tracking-tight font-mono">
              {reminder.notification_time.slice(0, 5)}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 px-4 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-lg shadow-sm transition-all active:scale-[0.98]"
          >
            OK, Recebido
          </button>
        </div>
      </div>
    </div>
  );
};
