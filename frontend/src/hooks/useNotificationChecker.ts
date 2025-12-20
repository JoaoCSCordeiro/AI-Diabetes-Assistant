import { useEffect, useRef } from 'react';
import { Reminder } from '../types/reminder';

export const useNotificationChecker = (
  reminders: Reminder[],
  onTrigger?: (reminder: Reminder) => void
) => {
  // Guarda o último minuto verificado para evitar notificações duplicadas no mesmo minuto
  const lastCheckedMinute = useRef<string | null>(null);
  
  // Ref para manter os lembretes atualizados dentro do setInterval sem reiniciar o timer
  const remindersRef = useRef(reminders);
  
  // Ref para o callback, para não precisar de reiniciar o efeito se a função mudar
  const onTriggerRef = useRef(onTrigger);

  // Atualiza os refs sempre que as props mudarem
  useEffect(() => {
    remindersRef.current = reminders;
    onTriggerRef.current = onTrigger;
  }, [reminders, onTrigger]);

  // 1. Solicitar permissão ao montar o hook
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  }, []);

  // 2. Configurar o intervalo de verificação
  useEffect(() => {
    const checkReminders = () => {
      const currentReminders = remindersRef.current;
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;

      // Se já verificámos este minuto, ignoramos para não disparar novamente
      if (currentTime === lastCheckedMinute.current) {
        return;
      }

      // Atualizamos o ref para o minuto atual
      lastCheckedMinute.current = currentTime;

      currentReminders.forEach((reminder) => {
        // O backend envia "HH:MM:SS", extraímos apenas "HH:MM"
        const reminderTime = reminder.notification_time.slice(0, 5);

        if (reminderTime === currentTime) {
          // 1. Notificação Nativa do Browser
          if (Notification.permission === 'granted') {
            new Notification(`Lembrete: ${reminder.title}`, {
              body: `Está na hora: ${reminder.title}`,
              requireInteraction: true,
            });
          }

          // 2. Callback para UI interna (Popup)
          if (onTriggerRef.current) {
            onTriggerRef.current(reminder);
          }
        }
      });
    };

    // Executa imediatamente e depois a cada 15 segundos
    checkReminders();
    const intervalId = setInterval(checkReminders, 15000);

    // Cleanup do intervalo ao desmontar
    return () => clearInterval(intervalId);
  }, []); // Dependência vazia: o intervalo é configurado apenas uma vez
};
