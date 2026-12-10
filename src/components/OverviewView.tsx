import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Play,
  RefreshCw,
  Search
} from 'lucide-react';
import { DAILY_FACTS, WARS, WARS_BY_ID } from '../data/wars';
import { HISTORICAL_FIGURES } from '../data/figures';
import { PEACE_TREATIES } from '../data/treaties';
import { KEY_BATTLES } from '../data/battles';
import { ALL_QUESTIONS } from '../data/questions';
import { ActiveTestSession } from '../types/history';
import { BookmarkEntry } from '../db/storage';
import { ArchivalImage } from './ArchivalImage';

interface OverviewViewProps {
  studiedWarIds: string[];
  bookmarks: BookmarkEntry[];
  activeSession: ActiveTestSession | null;
  onOpenWar: (warId: string) => void;
  onOpenTheoryCatalog: () => void;
  onOpenPractice: () => void;
  onResumeSession: () => void;
  onStartWarTest: (warId: string) => void;
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onOpenAtlasSection: (section: 'timeline' | 'figures' | 'treaties' | 'battles', query?: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  studiedWarIds,
  bookmarks,
  activeSession,
  onOpenWar,
  onOpenTheoryCatalog,
  onOpenPractice,
  onResumeSession,
  onStartWarTest,
  onToggleBookmark,
  onOpenAtlasSection
}) => {
  // Deterministic initial daily fact based on day of year
  const initialFactIndex = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    return dayOfYear % DAILY_FACTS.length;
  }, []);

  const [factIndex, setFactIndex] = useState(initialFactIndex);
  const [searchQuery, setSearchQuery] = useState('');

  const currentFact = DAILY_FACTS[factIndex];
  const isFactBookmarked = bookmarks.some((b) => b.factId === currentFact.id);

  const handleNextFact = () => {
    setFactIndex((prev) => (prev + 1) % DAILY_FACTS.length);
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;

    const matchedWars = WARS.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.years.toLowerCase().includes(q) ||
        w.generalInfo.russianMonarchs.toLowerCase().includes(q) ||
        w.generalInfo.ottomanSultans.toLowerCase().includes(q) ||
        w.outcomes.treatySummary.toLowerCase().includes(q)
    ).slice(0, 5);

    const matchedFigures = HISTORICAL_FIGURES.filter(
      (f) => f.name.toLowerCase().includes(q) || f.rankOrTitle.toLowerCase().includes(q)
    ).slice(0, 5);

    const matchedTreaties = PEACE_TREATIES.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.date.toLowerCase().includes(q) ||
        t.territorialResult.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedBattles = KEY_BATTLES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.russianCommanders.toLowerCase().includes(q)
    ).slice(0, 4);

    return {
      wars: matchedWars,
      figures: matchedFigures,
      treaties: matchedTreaties,
      battles: matchedBattles,
      total: matchedWars.length + matchedFigures.length + matchedTreaties.length + matchedBattles.length
    };
  }, [searchQuery]);

  return (
    <div className="space-y-10">
      {/* Unfinished test banner */}
      {activeSession && (
        <section className="border border-[#7A1C24]/40 dark:border-[#D4AF37]/40 bg-[#F7F4EE] dark:bg-[#131C31] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
              Незавершённое тестирование
            </div>
            <p className="mt-1 text-sm font-medium text-[#0F2342] dark:text-slate-100">
              {activeSession.title} — отвечено на {Object.keys(activeSession.answers).length} из{' '}
              {activeSession.questionIds.length} вопросов
            </p>
          </div>
          <button
            type="button"
            onClick={onResumeSession}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Продолжить тест</span>
          </button>
        </section>
      )}

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-stone-200 dark:border-slate-800 pb-10">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
            Образовательный исторический архив и тренажёр · XVI–XX вв.
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#0F2342] dark:text-slate-50 leading-[1.1] tracking-tight">
            Русско-турецкие войны: история противостояния
          </h1>
          <p className="text-base sm:text-lg text-stone-700 dark:text-slate-300 leading-relaxed max-w-2xl">
            Систематизированный справочник по двенадцати войнам между Россией и Османской империей (1568–1918 гг.) — от
            Астраханского похода при Иване Грозном до Кавказского фронта Первой мировой войны. Изучайте причины, ход
            кампаний, полководцев, мирные договоры и проверяйте знания в интерактивном тренажёре.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenTheoryCatalog}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Открыть раздел «Теория»</span>
            </button>
            <button
              type="button"
              onClick={onOpenPractice}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-[#7A1C24] dark:border-[#D4AF37] text-[#7A1C24] dark:text-[#D4AF37] hover:bg-[#7A1C24] hover:text-white dark:hover:bg-[#D4AF37] dark:hover:text-[#0B1220] transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Перейти к тестам</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <ArchivalImage
            src="/src/assets/images/hero_black_sea_atlas_1796815204998.jpg"
            alt="Историческая карта Причерноморья, Крыма, Азова и Кавказа XVIII–XIX веков"
            caption="Картографический образ театра русско-турецких войн: Северное Причерноморье, Крым, устье Дуная, Босфор и Кавказ."
            aspectClass="aspect-[16/10]"
          />
        </div>
      </section>

      {/* 4-column Archive Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 dark:bg-slate-800 border border-stone-200 dark:border-slate-800">
        <div className="bg-[#FBF9F5] dark:bg-[#0B1220] p-5">
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
            12
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-600 dark:text-slate-400">
            Войн в справочнике (1568–1918)
          </div>
        </div>
        <div className="bg-[#FBF9F5] dark:bg-[#0B1220] p-5">
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
            {ALL_QUESTIONS.length}
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-600 dark:text-slate-400">
            Тестовых вопросов в банке
          </div>
        </div>
        <div className="bg-[#FBF9F5] dark:bg-[#0B1220] p-5">
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
            {PEACE_TREATIES.length}
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-600 dark:text-slate-400">
            Мирных договоров и актов
          </div>
        </div>
        <div className="bg-[#FBF9F5] dark:bg-[#0B1220] p-5">
          <div className="font-mono text-2xl sm:text-3xl font-bold text-[#7A1C24] dark:text-[#D4AF37] tabular-nums">
            {studiedWarIds.length} / {WARS.length}
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-600 dark:text-slate-400">
            Войн отмечено изученными
          </div>
        </div>
      </section>

      {/* Search & Daily Fact Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Global Quick Search */}
        <div className="lg:col-span-6 border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-6">
          <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
            Поиск по историческому архиву
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-slate-400">
            Найдите войну по году, полководца, мирный договор или ключевое сражение.
          </p>
          <div className="relative mt-4">
            <Search className="w-4 h-4 text-stone-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Например: Суворов, Кючук-Кайнарджи, 1877, Измаил..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:border-[#0F2342] dark:focus:border-[#D4AF37]"
              aria-label="Поиск по архиву"
            />
          </div>

          {searchResults ? (
            <div className="mt-4 space-y-4">
              {searchResults.total === 0 ? (
                <p className="text-sm text-stone-600 dark:text-slate-400">
                  По запросу «{searchQuery}» ничего не найдено. Попробуйте указать фамилию, город или год.
                </p>
              ) : (
                <>
                  {searchResults.wars.length > 0 && (
                    <div>
                      <div className="text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-slate-400 mb-1.5">
                        Войны
                      </div>
                      <ul className="space-y-1">
                        {searchResults.wars.map((w) => (
                          <li key={w.id}>
                            <button
                              type="button"
                              onClick={() => onOpenWar(w.id)}
                              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-200 dark:border-slate-800 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="font-medium text-[#0F2342] dark:text-slate-100">{w.title}</span>
                              <span className="font-mono text-xs text-stone-500 dark:text-slate-400 shrink-0">
                                {w.years}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {searchResults.figures.length > 0 && (
                    <div>
                      <div className="text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-slate-400 mb-1.5">
                        Исторические личности
                      </div>
                      <ul className="space-y-1">
                        {searchResults.figures.map((f) => (
                          <li key={f.id}>
                            <button
                              type="button"
                              onClick={() => onOpenAtlasSection('figures', f.name)}
                              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-200 dark:border-slate-800 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="font-medium text-[#0F2342] dark:text-slate-100">{f.name}</span>
                              <span className="text-xs text-stone-500 dark:text-slate-400 shrink-0">{f.lifeYears}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {searchResults.treaties.length > 0 && (
                    <div>
                      <div className="text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-slate-400 mb-1.5">
                        Мирные договоры
                      </div>
                      <ul className="space-y-1">
                        {searchResults.treaties.map((t) => (
                          <li key={t.id}>
                            <button
                              type="button"
                              onClick={() => onOpenAtlasSection('treaties', t.name)}
                              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-200 dark:border-slate-800 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="font-medium text-[#0F2342] dark:text-slate-100">{t.name}</span>
                              <span className="font-mono text-xs text-stone-500 dark:text-slate-400 shrink-0">
                                {t.year} г.
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {searchResults.battles.length > 0 && (
                    <div>
                      <div className="text-xs uppercase tracking-wider font-semibold text-stone-500 dark:text-slate-400 mb-1.5">
                        Сражения
                      </div>
                      <ul className="space-y-1">
                        {searchResults.battles.map((b) => (
                          <li key={b.id}>
                            <button
                              type="button"
                              onClick={() => onOpenAtlasSection('battles', b.name)}
                              className="w-full text-left px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-200 dark:border-slate-800 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="font-medium text-[#0F2342] dark:text-slate-100">{b.name}</span>
                              <span className="font-mono text-xs text-stone-500 dark:text-slate-400 shrink-0">
                                {b.year} г.
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="mt-5 pt-4 border-t border-stone-200 dark:border-slate-700/70 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => onOpenAtlasSection('timeline')}
                className="text-left px-3 py-2 border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] hover:border-[#0F2342] dark:hover:border-[#D4AF37] text-[#0F2342] dark:text-slate-200 font-medium cursor-pointer"
              >
                Хронология 1568–1918 →
              </button>
              <button
                type="button"
                onClick={() => onOpenAtlasSection('figures')}
                className="text-left px-3 py-2 border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] hover:border-[#0F2342] dark:hover:border-[#D4AF37] text-[#0F2342] dark:text-slate-200 font-medium cursor-pointer"
              >
                Полководцы и личности →
              </button>
              <button
                type="button"
                onClick={() => onOpenAtlasSection('treaties')}
                className="text-left px-3 py-2 border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] hover:border-[#0F2342] dark:hover:border-[#D4AF37] text-[#0F2342] dark:text-slate-200 font-medium cursor-pointer"
              >
                Мирные договоры →
              </button>
              <button
                type="button"
                onClick={() => onOpenAtlasSection('battles')}
                className="text-left px-3 py-2 border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] hover:border-[#0F2342] dark:hover:border-[#D4AF37] text-[#0F2342] dark:text-slate-200 font-medium cursor-pointer"
              >
                Ключевые сражения →
              </button>
            </div>
          )}
        </div>

        {/* Historical Fact of the Day */}
        <div className="lg:col-span-6 border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
                Исторический факт дня · {WARS_BY_ID[currentFact.warId]?.years}
              </span>
              <button
                type="button"
                onClick={handleNextFact}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-slate-400 hover:text-[#0F2342] dark:hover:text-[#D4AF37] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Следующий факт</span>
              </button>
            </div>
            <h2 className="mt-3 font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
              {currentFact.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-700 dark:text-slate-300 leading-relaxed">
              {currentFact.fact}
            </p>
            <p className="mt-3 text-xs text-stone-500 dark:text-slate-400">
              Источник: {currentFact.source}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenWar(currentFact.warId)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
            >
              <span>Читать раздел о войне</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  factId: currentFact.id,
                  warId: currentFact.warId,
                  title: currentFact.title,
                  text: currentFact.fact
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:border-[#7A1C24] dark:hover:border-[#D4AF37] cursor-pointer"
            >
              {isFactBookmarked ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5 text-[#7A1C24] dark:text-[#D4AF37]" />
                  <span>В закладках</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Сохранить в закладки</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Chronological Entry Grid of All 12 Wars */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#0F2342] dark:text-slate-100">
              Двенадцать русско-турецких войн
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-slate-400">
              Выберите войну для подробного изучения по единой академической структуре (А–Ж) или перейдите сразу к тесту.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTheoryCatalog}
            className="text-sm font-semibold text-[#7A1C24] dark:text-[#D4AF37] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Все фильтры и каталог →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {WARS.map((war) => {
            const isStudied = studiedWarIds.includes(war.id);
            return (
              <article
                key={war.id}
                className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 flex flex-col justify-between hover:border-[#0F2342] dark:hover:border-[#D4AF37] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-[#7A1C24] dark:text-[#D4AF37] tabular-nums">
                      {String(war.order).padStart(2, '0')} · {war.years} · {war.era}
                    </span>
                    {isStudied && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Изучено</span>
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100 leading-snug">
                    {war.shortTitle}
                  </h3>
                  <p className="mt-2 text-xs text-stone-600 dark:text-slate-400">
                    <strong className="text-stone-800 dark:text-slate-200">Россия:</strong>{' '}
                    {war.generalInfo.russianMonarchs}
                  </p>
                  <p className="mt-1 text-xs text-stone-600 dark:text-slate-400">
                    <strong className="text-stone-800 dark:text-slate-200">Османская империя:</strong>{' '}
                    {war.generalInfo.ottomanSultans}
                  </p>
                  <p className="mt-3 text-sm text-stone-700 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {war.outcomes.diplomaticOutcome}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenWar(war.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    <span>Изучить материал</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartWarTest(war.id)}
                    className="text-xs font-medium text-stone-600 dark:text-slate-400 hover:text-[#7A1C24] dark:hover:text-[#D4AF37] cursor-pointer"
                  >
                    Тест →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
