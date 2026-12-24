import { useEffect, useRef, useState } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';

const TOAST_MESSAGES = [
  'Кнопка отправила отчёт вашему тимлиду',
  'Осталось мест: 0',
  'Ошибка 0xСНЕГ: снег не найден',
  'Дед Мороз запросил доступ к микрофону',
  'Обновление 2027 устанавливается... 13%',
  'Кнопка добавила вас в чат «Сломанный снег»',
  'Оливье.exe перестал отвечать',
  'Ваш подарок доставлен в другое измерение',
  'Система переполнена мандаринами',
  'Кнопка пожаловалась в поддержку',
  'Найдено 42 лишних снежинки. Удалить? Нет',
  'Хаос обновлён до последней версии',
] as const;

const TOAST_ICONS = ['⚠️', '🔔', '❄️', '🎅', '🎁', '💾', '📢'] as const;
const MAX_TOASTS = 5;

interface Toast {
  id: number;
  icon: string;
  message: string;
}

export default function FakeToasts({ level }: { level: number }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextIdRef = useRef(0);
  const messageIndexRef = useRef(0);

  useEffect(() => {
    const push = () => {
      const id = nextIdRef.current;
      nextIdRef.current += 1;
      const message = TOAST_MESSAGES[messageIndexRef.current % TOAST_MESSAGES.length];
      messageIndexRef.current += 1;

      setToasts((previous) => [
        ...previous.slice(-(MAX_TOASTS - 1)),
        { id, icon: TOAST_ICONS[id % TOAST_ICONS.length], message },
      ]);
    };

    push();
    const interval = window.setInterval(
      push,
      Math.max(1200, 2400 - (level - CHAOS_THRESHOLDS.fakeToasts) * 200),
    );

    return () => window.clearInterval(interval);
  }, [level]);

  return (
    <div className="fake-toasts" role="presentation" aria-hidden="true">
      {toasts.map((toast) => (
        <div key={toast.id} className="fake-toast">
          <span className="fake-toast__icon">{toast.icon}</span>
          <span className="fake-toast__body">
            <span className="fake-toast__title">Снег.Система</span>
            <span className="fake-toast__message">{toast.message}</span>
          </span>
          <span className="fake-toast__time">сейчас</span>
        </div>
      ))}
    </div>
  );
}
