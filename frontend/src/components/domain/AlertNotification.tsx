import React, { useEffect } from 'react';

interface AlertNotificationProps {
  message: string;
  type: 'high' | 'low';
  onClose: () => void;
}

const AlertNotification: React.FC<AlertNotificationProps> = ({ message, type, onClose }) => {
  const bgColor = type === 'high' ? 'bg-red-500' : 'bg-yellow-500';
  const title = type === 'high' ? 'Critically High Glucose' : 'Critically Low Glucose';

  useEffect(() => {
    const timer = setTimeout(onClose, 10000); // Auto-close after 10 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-5 right-5 p-4 rounded-lg shadow-lg text-white ${bgColor} z-50`}>
      <div className="flex justify-between items-center">
        <h3 className="font-bold">{title}</h3>
        <button onClick={onClose} className="ml-4 text-xl font-bold">&times;</button>
      </div>
      <p>{message}</p>
    </div>
  );
};

export default AlertNotification;
