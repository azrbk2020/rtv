import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, ClipboardCheck, Search } from 'lucide-react';
import { WARS } from '../data/wars';
import { TREATIES_BY_ID } from '../data/treaties';
import { EraLabel } from '../types/history';

interface WarsCatalogViewProps {
  studiedWarIds: string[];
  onOpenWar: (warId: string) => void;
  onToggleStudied: (warId: string) => void;
  onStartWarTest: (warId: string) => void;
}

const ERAS: Array<'all' | EraLabel> = ['all', 'XVI век', 'XVII век', 'XVIII век', 'XIX век', 'XX век'];

export const WarsCatalogView: React.FC<WarsCatalogViewProps> = ({
  studiedWarIds,
  onOpenWar,
  onToggleStudied,
  onStartWarTest
}) => {
  const [query, setQuery] = useState('');
  const [selectedEra, setSelectedEra] = useState<'all' | EraLabel>('all');
  const [studyFilter, setStudyFilter] = useState<'all' | 'studied' | 'unstudied'>('all');

  const filteredWars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WARS.filter((war) => {
      if (selectedEra !== 'all' && war.era !== selectedEra) return false;
      const isStudied = studiedWarIds.includes(war.id);
      if (studyFilter === 'studied' && !isStudied) return false;
      if (studyFilter === 'unstudied' && isStudied) return false;

      if (!q) return true;
      const treatyName = war.outcomes.treatyId ? TREATIES_BY_ID[war.outcomes.treatyId]?.name ?? '' : '';
      return (
        war.title.toLowerCase().includes(q) ||
        war.shortTitle.toLowerCase().includes(q) ||
        war.years.toLowerCase().includes(q) ||
        war.generalInfo.russianMonarchs.toLowerCase().includes(q) ||
        war.generalInfo.ottomanSultans.toLowerCase().includes(q) ||
        war.outcomes.treatySummary.toLowerCase().includes(q) ||
        treatyName.toLowerCase().includes(q)
      );
    });
  }, [query, selectedEra, studyFilter, studiedWarIds]);

  return (
    <div className="space-y-8">
      <div className="border-b border-stone-200 dark:border-slate-800 pb-6">
        <div className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
          Теоретический справочник
        </div>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#0F2342] dark:text-slate-100">
          Каталог русско-турецких войн (1568–1918)
        </h1>
        <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-slate-400 max-w-3xl">
          Каждая страница содержит полный исторический разбор: общую информацию, причины, цели сторон, поэтапный ход
          кампаний, биографии участников, мирные договоры и значение войны. Отмечайте изученные темы для контроля
          прогресса.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Фильтр по названию, году, монарху или договору..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[#0F2342] dark:focus:border-[#D4AF37]"
              aria-label="Поиск в каталоге войн"
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `Все (${WARS.length})` },
                { id: 'studied', label: `Изучено (${studiedWarIds.length})` },
                { id: 'unstudied', label: `Осталось (${WARS.length - studiedWarIds.length})` }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStudyFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  studyFilter === opt.id
                    ? 'bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] border-[#0F2342] dark:border-[#D4AF37]'
                    : 'bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:border-[#0F2342]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-200 dark:border-slate-700/70">
          <span className="text-xs font-semibold text-stone-500 dark:text-slate-400 mr-1">Эпоха:</span>
          {ERAS.map((era) => (
            <button
              key={era}
              type="button"
              onClick={() => setSelectedEra(era)}
              className={`px-3 py-1 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                selectedEra === era
                  ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] border-[#7A1C24] dark:border-[#D4AF37]'
                  : 'bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:border-[#7A1C24]'
              }`}
            >
              {era === 'all' ? 'Все века' : era}
            </button>
          ))}
        </div>
      </div>

      {/* Wars List */}
      {filteredWars.length === 0 ? (
        <div className="border border-stone-200 dark:border-slate-800 p-8 text-center text-stone-600 dark:text-slate-400">
          По выбранным фильтрам войн не найдено. Попробуйте сбросить фильтр эпохи или поисковый запрос.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredWars.map((war) => {
            const isStudied = studiedWarIds.includes(war.id);
            const treaty = war.outcomes.treatyId ? TREATIES_BY_ID[war.outcomes.treatyId] : undefined;
            return (
              <article
                key={war.id}
                className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 transition-colors hover:border-[#0F2342] dark:hover:border-[#D4AF37]"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-stone-500 dark:text-slate-400 tabular-nums">
                      <span className="font-bold text-[#7A1C24] dark:text-[#D4AF37]">
                        Война № {war.order}
                      </span>
                      <span>·</span>
                      <span>{war.years}</span>
                      <span>·</span>
                      <span>{war.era}</span>
                      {treaty && (
                        <>
                          <span>·</span>
                          <span className="font-sans text-stone-700 dark:text-slate-300">{treaty.name}</span>
                        </>
                      )}
                    </div>

                    <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
                      <button
                        type="button"
                        onClick={() => onOpenWar(war.id)}
                        className="text-left hover:text-[#7A1C24] dark:hover:text-[#D4AF37] transition-colors cursor-pointer"
                      >
                        {war.title}
                      </button>
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-stone-600 dark:text-slate-400">
                      <div>
                        <strong className="text-stone-800 dark:text-slate-200">Правители России:</strong>{' '}
                        {war.generalInfo.russianMonarchs}
                      </div>
                      <div>
                        <strong className="text-stone-800 dark:text-slate-200">Османские султаны:</strong>{' '}
                        {war.generalInfo.ottomanSultans}
                      </div>
                    </div>

                    <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed pt-1">
                      {war.outcomes.militaryResult} {war.outcomes.territorialChanges}
                    </p>
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2.5 shrink-0 pt-2 lg:pt-0">
                    <button
                      type="button"
                      onClick={() => onOpenWar(war.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                    >
                      <span>Открыть статью</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onStartWarTest(war.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-slate-300 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] whitespace-nowrap cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Тест</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleStudied(war.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border whitespace-nowrap cursor-pointer ${
                          isStudied
                            ? 'border-emerald-600/50 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                            : 'border-stone-300 dark:border-slate-700 text-stone-600 dark:text-slate-400 hover:border-stone-500'
                        }`}
                      >
                        {isStudied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                        <span>{isStudied ? 'Изучено' : 'Отметить изученной'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
