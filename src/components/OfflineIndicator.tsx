import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800/70 px-4 py-2 text-xs text-amber-950 dark:text-amber-200"
    >
      <div className="max-w-7xl mx-auto flex items-center gap-2">
        <WifiOff className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
        <span>
          Офлайн-режим: используются локально сохранённые материалы и тесты. Ваш прогресс сохраняется на устройстве.
        </span>
      </div>
    </div>
  );
};
