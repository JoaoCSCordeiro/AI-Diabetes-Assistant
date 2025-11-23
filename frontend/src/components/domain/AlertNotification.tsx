import React, { useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AlertNotificationProps {
  message: string;
  type: 'high' | 'low';
  onClose: () => void;
}

const AlertNotification: React.FC<AlertNotificationProps> = ({ message, type, onClose }) => {
  const title = type === 'high' ? 'Glicemia Criticamente Alta' : 'Glicemia Criticamente Baixa';

  // Custom styles for "low" type since ShadCN default alert is usually just standard colors
  // We might want a specific yellow/warning style.
  // For now, let's use 'destructive' for high (red) and standard (or custom class) for low.

  const isHigh = type === 'high';

  useEffect(() => {
    const timer = setTimeout(onClose, 10000); // Auto-close after 10 seconds
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-5 right-5 z-50 w-full max-w-sm animate-in fade-in slide-in-from-top-5">
      <Alert
        variant={isHigh ? 'destructive' : 'default'}
        className={`shadow-lg border-l-4 ${!isHigh ? 'border-l-yellow-500 bg-yellow-50 text-yellow-900 border-yellow-200' : 'border-l-red-600'}`}
      >
        <AlertCircle className="h-4 w-4" />
        <div className="flex justify-between items-start w-full">
          <div className="flex-1">
            <AlertTitle className="font-bold">{title}</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={`h-6 w-6 -mt-1 -mr-2 ${!isHigh ? 'text-yellow-900 hover:bg-yellow-100 hover:text-yellow-900' : 'text-destructive-foreground hover:bg-destructive/90'}`}
            onClick={onClose}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </Button>
        </div>
      </Alert>
    </div>
  );
};

export default AlertNotification;
