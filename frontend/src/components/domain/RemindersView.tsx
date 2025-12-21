import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { ReminderList } from './ReminderList';
import { ReminderForm } from './ReminderForm';
import { Reminder } from '../../types/reminder';

export const RemindersView: React.FC = () => {
  const [viewState, setViewState] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(null);
  // Key to force list refresh
  const [refreshKey, setRefreshKey] = useState(0);

  const handleEdit = (reminder: Reminder) => {
    setSelectedReminder(reminder);
    setViewState('edit');
  };

  const handleCreate = () => {
    setSelectedReminder(null);
    setViewState('create');
  };

  const handleSuccess = () => {
    setViewState('list');
    setSelectedReminder(null);
    setRefreshKey((prev) => prev + 1);
  };

  const handleCancel = () => {
    setViewState('list');
    setSelectedReminder(null);
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      {viewState === 'list' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Lembretes</h1>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-md hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Adicionar Lembrete
            </button>
          </div>
          <ReminderList key={refreshKey} onEdit={handleEdit} />
        </>
      )}

      {(viewState === 'create' || viewState === 'edit') && (
        <ReminderForm
          existingReminder={selectedReminder}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
};
