import React from 'react';
import { FigureRoleCategory, FigureSide } from '../types/history';

interface FigureEmblemProps {
  name: string;
  side: FigureSide;
  category: FigureRoleCategory;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/[()«»"]/g, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ИЛ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export const FigureEmblem: React.FC<FigureEmblemProps> = ({ name, side, category }) => {
  const initials = getInitials(name);

  const palette =
    side === 'russia'
      ? {
          bg: 'bg-[#0F2342] dark:bg-[#0D1A33]',
          ring: '#D4AF37',
          text: 'text-[#FBF9F5]'
        }
      : side === 'ottoman'
        ? {
            bg: 'bg-[#5E161E] dark:bg-[#491118]',
            ring: '#E5C158',
            text: 'text-[#FBF9F5]'
          }
        : {
            bg: 'bg-stone-700 dark:bg-slate-800',
            ring: '#CBD5E1',
            text: 'text-stone-100'
          };

  const roleSymbol =
    category === 'monarch'
      ? 'Корона'
      : category === 'admiral'
        ? 'Флот'
        : category === 'commander'
          ? 'Полководец'
          : 'Дипломат';

  return (
    <div
      className={`relative w-14 h-16 shrink-0 flex flex-col items-center justify-center border border-stone-300 dark:border-slate-700 ${palette.bg} ${palette.text} select-none`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 56 64" className="absolute inset-0 w-full h-full opacity-25">
        <rect x="4" y="4" width="48" height="56" fill="none" stroke={palette.ring} strokeWidth="1" />
        <circle cx="28" cy="28" r="18" fill="none" stroke={palette.ring} strokeWidth="0.9" strokeDasharray="2 2" />
      </svg>
      <span className="relative font-serif text-lg font-bold tracking-wider leading-none">{initials}</span>
      <span className="relative mt-1 text-[9px] uppercase tracking-wider opacity-80">{roleSymbol}</span>
    </div>
  );
};
