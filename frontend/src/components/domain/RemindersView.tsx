import React, { useState } from 'react';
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
          <div className="flex justify-end mb-4">
            <button
              onClick={handleCreate}
              className="px-4 py-2 text-white bg-green-600 rounded hover:bg-green-700"
            >
              Add Reminder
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
