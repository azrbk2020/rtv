import React, { useState } from 'react';
import { Compass } from 'lucide-react';

interface ArchivalImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClass?: string;
}

export const ArchivalImage: React.FC<ArchivalImageProps> = ({
  src,
  alt,
  caption,
  className = '',
  aspectClass = 'aspect-[16/9]'
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`overflow-hidden border border-stone-200 dark:border-slate-800 bg-stone-100 dark:bg-slate-900 ${className}`}>
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-stone-200 dark:bg-slate-900`}>
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="w-full h-full object-cover transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-stone-100 to-stone-200 dark:from-slate-900 dark:to-slate-800 text-stone-600 dark:text-slate-400">
            <Compass className="w-8 h-8 mb-2 text-[#7A1C24] dark:text-[#D4AF37]" />
            <p className="font-serif text-base font-semibold text-stone-800 dark:text-slate-200 max-w-md">
              {alt}
            </p>
            <p className="text-xs mt-1 text-stone-500 dark:text-slate-400">
              Архивная иллюстрация недоступна в текущем представлении
            </p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="px-4 py-2.5 text-xs text-stone-600 dark:text-slate-400 bg-[#F7F4EE] dark:bg-[#0D1628] border-t border-stone-200 dark:border-slate-800 leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
