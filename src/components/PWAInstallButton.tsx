import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F2342] dark:text-slate-200 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Установить приложение для работы офлайн"
      >
        <Download className="w-3.5 h-3.5 text-[#7A1C24] dark:text-[#D4AF37]" />
        <span>Установить приложение</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-pwa-title"
        >
          <div className="w-full max-w-md bg-[#FBF9F5] dark:bg-[#131C31] border border-stone-300 dark:border-slate-700 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-3">
              <h3 id="ios-pwa-title" className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">
                Установка на iPhone и iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                aria-label="Закрыть инструкцию"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              Чтобы пользоваться справочником и тестами без интернета как отдельным приложением:
            </p>
            <ol className="mt-4 space-y-3 text-sm text-stone-800 dark:text-slate-200">
              <li className="flex items-start gap-3">
                <span className="font-mono text-xs font-bold text-[#7A1C24] dark:text-[#D4AF37] pt-0.5">01</span>
                <span>
                  Нажмите кнопку <Share className="inline w-4 h-4 mx-1 text-[#0F2342] dark:text-[#D4AF37]" />{' '}
                  <strong>«Поделиться»</strong> на нижней панели браузера Safari.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-mono text-xs font-bold text-[#7A1C24] dark:text-[#D4AF37] pt-0.5">02</span>
                <span>
                  Выберите пункт <PlusSquare className="inline w-4 h-4 mx-1 text-[#0F2342] dark:text-[#D4AF37]" />{' '}
                  <strong>«На экран «Домой»</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-mono text-xs font-bold text-[#7A1C24] dark:text-[#D4AF37] pt-0.5">03</span>
                <span>Подтвердите установку нажатием <strong>«Добавить»</strong> в правом верхнем углу.</span>
              </li>
            </ol>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="px-4 py-2 text-xs font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 transition-opacity cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
