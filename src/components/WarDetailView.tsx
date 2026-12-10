import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink
} from 'lucide-react';
import { WARS, WARS_BY_ID } from '../data/wars';
import { FIGURES_BY_ID } from '../data/figures';
import { TREATIES_BY_ID } from '../data/treaties';
import { KEY_BATTLES } from '../data/battles';
import { BookmarkEntry } from '../db/storage';
import { ArchivalImage } from './ArchivalImage';
import { FigureEmblem } from './FigureEmblem';

interface WarDetailViewProps {
  warId: string;
  studiedWarIds: string[];
  bookmarks: BookmarkEntry[];
  onBackToCatalog: () => void;
  onSelectWar: (warId: string) => void;
  onToggleStudied: (warId: string) => void;
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onStartWarTest: (warId: string) => void;
  onOpenTreatyInAtlas: (treatyName: string) => void;
  onOpenFigureInAtlas: (figureName: string) => void;
}

const SECTION_ANCHORS = [
  { id: 'sec-a', label: 'А. Общая информация' },
  { id: 'sec-b', label: 'Б. Причины' },
  { id: 'sec-v', label: 'В. Цели сторон' },
  { id: 'sec-g', label: 'Г. Ход действий' },
  { id: 'sec-d', label: 'Д. Личности' },
  { id: 'sec-e', label: 'Е. Итоги' },
  { id: 'sec-zh', label: 'Ж. Значение' }
];

export const WarDetailView: React.FC<WarDetailViewProps> = ({
  warId,
  studiedWarIds,
  bookmarks,
  onBackToCatalog,
  onSelectWar,
  onToggleStudied,
  onToggleBookmark,
  onStartWarTest,
  onOpenTreatyInAtlas,
  onOpenFigureInAtlas
}) => {
  const war = WARS_BY_ID[warId] ?? WARS[0];
  const currentIdx = WARS.findIndex((w) => w.id === war.id);
  const prevWar = currentIdx > 0 ? WARS[currentIdx - 1] : null;
  const nextWar = currentIdx < WARS.length - 1 ? WARS[currentIdx + 1] : null;

  const isStudied = studiedWarIds.includes(war.id);
  const warFigures = war.figureIds.map((id) => FIGURES_BY_ID[id]).filter(Boolean);
  const warBattles = KEY_BATTLES.filter((b) => b.warId === war.id);
  const warTreaty = war.outcomes.treatyId ? TREATIES_BY_ID[war.outcomes.treatyId] : undefined;

  return (
    <div className="space-y-8">
      {/* Top Back & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 dark:text-slate-400 hover:text-[#0F2342] dark:hover:text-[#D4AF37] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>К списку всех войн</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleStudied(war.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              isStudied
                ? 'border-emerald-600/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-[#131C31] text-stone-800 dark:text-slate-200 hover:border-[#0F2342]'
            }`}
          >
            {isStudied ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
            <span>{isStudied ? 'Отмечено как изученная' : 'Отметить как изученную'}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartWarTest(war.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Тест по этой войне</span>
          </button>
        </div>
      </div>

      {/* War Hero Header */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-[#7A1C24] dark:text-[#D4AF37] font-semibold tabular-nums">
            Война {war.order} из {WARS.length} · {war.years} · {war.era}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#0F2342] dark:text-slate-50 leading-tight">
            {war.title}
          </h1>
          <p className="text-base text-stone-700 dark:text-slate-300 leading-relaxed drop-cap">
            {war.generalInfo.internationalContext}
          </p>
        </div>
        <div className="lg:col-span-5">
          <ArchivalImage
            src={war.heroImage}
            alt={war.title}
            caption={war.imageCaption}
            aspectClass="aspect-[4/3]"
          />
        </div>
      </header>

      {/* Section Quick Navigation */}
      <nav
        aria-label="Разделы статьи о войне"
        className="flex flex-wrap items-center gap-2 border-y border-stone-200 dark:border-slate-800 py-3 bg-[#F7F4EE] dark:bg-[#131C31] px-4"
      >
        {SECTION_ANCHORS.map((sec) => (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className="px-2.5 py-1 text-xs font-medium text-[#0F2342] dark:text-slate-200 hover:text-[#7A1C24] dark:hover:text-[#D4AF37] border border-transparent hover:border-stone-300 dark:hover:border-slate-700 transition-colors"
          >
            {sec.label}
          </a>
        ))}
      </nav>

      {/* А. Общая информация */}
      <section id="sec-a" className="scroll-mt-24 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          А. Общая информация
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4 space-y-2 text-sm">
            <div>
              <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400 block">
                Название и хронологические рамки
              </span>
              <span className="font-semibold text-[#0F2342] dark:text-slate-100">
                {war.generalInfo.name} ({war.generalInfo.years})
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400 block">
                Правители России
              </span>
              <span className="text-stone-800 dark:text-slate-200">{war.generalInfo.russianMonarchs}</span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400 block">
                Султаны Османской империи
              </span>
              <span className="text-stone-800 dark:text-slate-200">{war.generalInfo.ottomanSultans}</span>
            </div>
          </div>

          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4 space-y-2 text-sm">
            <span className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400 block">
              Основные участники конфликта
            </span>
            <ul className="list-disc pl-5 space-y-1 text-stone-800 dark:text-slate-200">
              {war.generalInfo.participants.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Б. Причины войны */}
      <section id="sec-b" className="scroll-mt-24 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          Б. Причины войны и повод к началу конфликта
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: 'Политические причины', text: war.causes.political },
            { label: 'Территориальные противоречия', text: war.causes.territorial },
            { label: 'Экономические интересы', text: war.causes.economic },
            { label: 'Религиозные и геополитические факторы', text: war.causes.religiousAndGeopolitical }
          ].map((item) => (
            <div
              key={item.label}
              className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5"
            >
              <h3 className="font-serif text-lg font-bold text-[#7A1C24] dark:text-[#D4AF37]">{item.label}</h3>
              <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
        <div className="border border-stone-300 dark:border-slate-700 bg-[#F7F4EE] dark:bg-[#0D1628] p-5">
          <div className="text-xs uppercase tracking-wider font-semibold text-[#0F2342] dark:text-[#D4AF37]">
            Непосредственный повод к началу войны
          </div>
          <p className="mt-2 text-sm text-stone-800 dark:text-slate-200 leading-relaxed">{war.causes.immediatePretext}</p>
        </div>
      </section>

      {/* В. Цели и задачи сторон */}
      <section id="sec-v" className="scroll-mt-24 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          В. Цели и задачи воюющих сторон
        </h2>
        <p className="text-sm sm:text-base text-stone-700 dark:text-slate-300 leading-relaxed">{war.goals.summary}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5">
            <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-100 dark:border-slate-800 pb-2">
              Цели и задачи России
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-700 dark:text-slate-300 list-disc pl-5">
              {war.goals.russianGoals.map((g, i) => (
                <li key={i} className="leading-relaxed">
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5">
            <h3 className="font-serif text-xl font-bold text-[#7A1C24] dark:text-[#D4AF37] border-b border-stone-100 dark:border-slate-800 pb-2">
              Цели и задачи Османской империи
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-700 dark:text-slate-300 list-disc pl-5">
              {war.goals.ottomanGoals.map((g, i) => (
                <li key={i} className="leading-relaxed">
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Г. Ход военных действий */}
      <section id="sec-g" className="scroll-mt-24 space-y-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          Г. Ход военных действий
        </h2>
        <p className="text-sm sm:text-base text-stone-700 dark:text-slate-300 leading-relaxed">{war.course.summary}</p>

        {/* Stages */}
        <div className="space-y-3">
          <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">Основные этапы войны</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {war.course.stages.map((st, idx) => (
              <div
                key={idx}
                className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-1.5"
              >
                <div className="font-mono text-xs font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
                  {st.period}
                </div>
                <h4 className="font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">{st.title}</h4>
                <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{st.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Yearly Events Table */}
        <div className="space-y-3">
          <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">
            Важнейшие события по годам
          </h3>
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] divide-y divide-stone-200 dark:divide-slate-800">
            {war.course.yearlyEvents.map((ev, idx) => (
              <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                <span className="font-mono text-sm font-bold text-[#7A1C24] dark:text-[#D4AF37] sm:w-32 shrink-0 tabular-nums">
                  {ev.year}
                </span>
                <span className="text-sm text-stone-800 dark:text-slate-200 leading-relaxed">{ev.event}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Land/Naval + Allies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-5">
            <h4 className="font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">
              Действия сухопутных и морских сил
            </h4>
            <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              {war.course.landAndNavalOps}
            </p>
          </div>
          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-5">
            <h4 className="font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">
              Роль союзников и европейских держав
            </h4>
            <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{war.course.alliesRole}</p>
          </div>
        </div>

        {/* Key Battles for this war */}
        {warBattles.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">
              Ключевые сражения и осады этой войны
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {warBattles.map((b) => (
                <div
                  key={b.id}
                  className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-2"
                >
                  <div className="text-xs font-mono text-stone-500 dark:text-slate-400">
                    {b.date} · {b.theater} · {b.location}
                  </div>
                  <h4 className="font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">{b.name}</h4>
                  <p className="text-xs text-stone-600 dark:text-slate-400">
                    <strong>Командующие (Россия):</strong> {b.russianCommanders} · <strong>(Османская империя):</strong>{' '}
                    {b.ottomanCommanders}
                  </p>
                  <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{b.course}</p>
                  <p className="text-xs text-[#7A1C24] dark:text-[#D4AF37] font-medium">
                    Итог: {b.result}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Д. Действующие лица */}
      <section id="sec-d" className="scroll-mt-24 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          Д. Действующие лица: полководцы, монархи и дипломаты
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {warFigures.map((fig) => (
            <article
              key={fig.id}
              className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-3"
            >
              <div className="flex items-start gap-4">
                <FigureEmblem name={fig.name} side={fig.side} category={fig.category} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-mono text-stone-500 dark:text-slate-400">
                    {fig.lifeYears} ·{' '}
                    {fig.side === 'russia'
                      ? 'Российская сторона'
                      : fig.side === 'ottoman'
                        ? 'Османская сторона'
                        : 'Союзники / европейские державы'}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">{fig.name}</h3>
                  <p className="text-xs font-medium text-[#7A1C24] dark:text-[#D4AF37]">{fig.rankOrTitle}</p>
                </div>
              </div>

              <div className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                <strong className="text-stone-900 dark:text-slate-100">Роль в войне:</strong>{' '}
                {fig.warRoles[war.id] ?? fig.historicalSignificance}
              </div>

              <div>
                <div className="text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-slate-400 mb-1">
                  Основные достижения
                </div>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-stone-700 dark:text-slate-300">
                  {fig.achievements.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-stone-500 dark:text-slate-400">{fig.historicalSignificance}</span>
                <button
                  type="button"
                  onClick={() => onOpenFigureInAtlas(fig.name)}
                  className="shrink-0 font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
                >
                  В справочнике →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Е. Итоги войны */}
      <section id="sec-e" className="scroll-mt-24 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          Е. Итоги войны и условия мирного договора
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5">
            <h3 className="font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">Военный результат</h3>
            <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              {war.outcomes.militaryResult}
            </p>
          </div>
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5">
            <h3 className="font-serif text-lg font-bold text-[#7A1C24] dark:text-[#D4AF37]">Дипломатический итог</h3>
            <p className="mt-2 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              {war.outcomes.diplomaticOutcome}
            </p>
          </div>
        </div>

        <div className="border border-stone-300 dark:border-slate-700 bg-[#F7F4EE] dark:bg-[#0D1628] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">
              {warTreaty ? `${warTreaty.name} (${warTreaty.date})` : 'Условия мирного урегулирования'}
            </h3>
            {warTreaty && (
              <button
                type="button"
                onClick={() => onOpenTreatyInAtlas(warTreaty.name)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1C24] dark:text-[#D4AF37] hover:underline cursor-pointer"
              >
                <span>Полная карточка договора</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <p className="text-sm text-stone-800 dark:text-slate-200 leading-relaxed">{war.outcomes.treatySummary}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4">
            <strong className="block text-[#0F2342] dark:text-slate-100 mb-1">Территориальные изменения</strong>
            <p className="text-stone-700 dark:text-slate-300 leading-relaxed">{war.outcomes.territorialChanges}</p>
          </div>
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4">
            <strong className="block text-[#0F2342] dark:text-slate-100 mb-1">Политические последствия</strong>
            <p className="text-stone-700 dark:text-slate-300 leading-relaxed">{war.outcomes.politicalConsequences}</p>
          </div>
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4">
            <strong className="block text-[#0F2342] dark:text-slate-100 mb-1">Экономические последствия</strong>
            <p className="text-stone-700 dark:text-slate-300 leading-relaxed">{war.outcomes.economicConsequences}</p>
          </div>
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4">
            <strong className="block text-[#0F2342] dark:text-slate-100 mb-1">
              Изменения в международном положении
            </strong>
            <p className="text-stone-700 dark:text-slate-300 leading-relaxed">{war.outcomes.internationalStanding}</p>
          </div>
        </div>
      </section>

      {/* Ж. Историческое значение */}
      <section id="sec-zh" className="scroll-mt-24 space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 border-b border-stone-200 dark:border-slate-800 pb-2">
          Ж. Историческое значение войны
        </h2>
        <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 space-y-4 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
          <div>
            <strong className="text-[#0F2342] dark:text-slate-100">Значение для внешней политики России:</strong>{' '}
            {war.significance.foreignPolicy}
          </div>
          <div>
            <strong className="text-[#0F2342] dark:text-slate-100">
              Влияние на Причерноморье, Кавказ и Балканы:
            </strong>{' '}
            {war.significance.blackSeaAndBalkans}
          </div>
          <div>
            <strong className="text-[#0F2342] dark:text-slate-100">Влияние на судьбу народов:</strong>{' '}
            {war.significance.peoplesFate}
          </div>
          <div>
            <strong className="text-[#0F2342] dark:text-slate-100">Расстановка сил между державами:</strong>{' '}
            {war.significance.balanceOfPower}
          </div>
          <div>
            <strong className="text-[#0F2342] dark:text-slate-100">
              Место в истории международных отношений:
            </strong>{' '}
            {war.significance.internationalRelations}
          </div>
          {war.significance.historiographicalNote && (
            <div className="pt-3 border-t border-stone-200 dark:border-slate-800 text-xs sm:text-sm bg-[#F7F4EE] dark:bg-[#0D1628] p-4">
              <strong className="text-[#7A1C24] dark:text-[#D4AF37]">Историографическое примечание:</strong>{' '}
              {war.significance.historiographicalNote}
            </div>
          )}
        </div>
      </section>

      {/* Ключевые факты для запоминания + закладки */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
          Ключевые факты для запоминания
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {war.keyFacts.map((fact) => {
            const isBookmarked = bookmarks.some((b) => b.factId === fact.id);
            return (
              <div
                key={fact.id}
                className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">{fact.title}</h3>
                  <p className="mt-1.5 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{fact.text}</p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark({
                        factId: fact.id,
                        warId: war.id,
                        title: fact.title,
                        text: fact.text
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-200 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] cursor-pointer"
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-[#7A1C24] dark:text-[#D4AF37]" />
                        <span>Сохранено в закладки</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>В закладки</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sources */}
      <section className="border-t border-stone-200 dark:border-slate-800 pt-5">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-slate-400">
          Источники и научная литература
        </h3>
        <ul className="mt-2 space-y-1 text-xs text-stone-600 dark:text-slate-400 list-disc pl-5">
          {war.sources.map((src, i) => (
            <li key={i}>{src}</li>
          ))}
        </ul>
      </section>

      {/* Bottom Prev / Next Navigation */}
      <footer className="border-t border-stone-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {prevWar ? (
          <button
            type="button"
            onClick={() => {
              onSelectWar(prevWar.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-left border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] px-4 py-3 hover:border-[#0F2342] dark:hover:border-[#D4AF37] cursor-pointer"
          >
            <div className="text-xs text-stone-500 dark:text-slate-400 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Предыдущая война</span>
            </div>
            <div className="mt-1 font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">
              {prevWar.shortTitle}
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextWar ? (
          <button
            type="button"
            onClick={() => {
              onSelectWar(nextWar.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-right border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] px-4 py-3 hover:border-[#0F2342] dark:hover:border-[#D4AF37] cursor-pointer"
          >
            <div className="text-xs text-stone-500 dark:text-slate-400 flex items-center justify-end gap-1">
              <span>Следующая война</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className="mt-1 font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">
              {nextWar.shortTitle}
            </div>
          </button>
        ) : (
          <div />
        )}
      </footer>
    </div>
  );
};
