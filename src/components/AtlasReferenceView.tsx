import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { WARS, WARS_BY_ID } from '../data/wars';
import { HISTORICAL_FIGURES } from '../data/figures';
import { PEACE_TREATIES } from '../data/treaties';
import { KEY_BATTLES } from '../data/battles';
import { BattleTheater, FigureSide } from '../types/history';
import { ArchivalImage } from './ArchivalImage';
import { FigureEmblem } from './FigureEmblem';

export type AtlasSubTab = 'timeline' | 'figures' | 'treaties' | 'battles';

interface AtlasReferenceViewProps {
  initialTab: AtlasSubTab;
  initialQuery?: string;
  onOpenWar: (warId: string) => void;
}

export const AtlasReferenceView: React.FC<AtlasReferenceViewProps> = ({
  initialTab,
  initialQuery = '',
  onOpenWar
}) => {
  const [activeTab, setActiveTab] = useState<AtlasSubTab>(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [selectedWarId, setSelectedWarId] = useState<string>('all');
  const [selectedSide, setSelectedSide] = useState<'all' | FigureSide>('all');
  const [onlyCoreTreaties, setOnlyCoreTreaties] = useState(false);
  const [selectedTheater, setSelectedTheater] = useState<'all' | BattleTheater>('all');

  useEffect(() => {
    setActiveTab(initialTab);
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialTab, initialQuery]);

  const handleTabSwitch = (tab: AtlasSubTab) => {
    setActiveTab(tab);
    setQuery('');
  };

  const filteredFigures = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HISTORICAL_FIGURES.filter((fig) => {
      if (selectedSide !== 'all' && fig.side !== selectedSide) return false;
      if (selectedWarId !== 'all' && !fig.warIds.includes(selectedWarId)) return false;
      if (!q) return true;
      return (
        fig.name.toLowerCase().includes(q) ||
        fig.rankOrTitle.toLowerCase().includes(q) ||
        fig.historicalSignificance.toLowerCase().includes(q)
      );
    });
  }, [query, selectedSide, selectedWarId]);

  const filteredTreaties = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PEACE_TREATIES.filter((t) => {
      if (onlyCoreTreaties && !t.featuredInCoreList) return false;
      if (selectedWarId !== 'all' && t.warId !== selectedWarId) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.place.toLowerCase().includes(q) ||
        t.territorialResult.toLowerCase().includes(q) ||
        t.keyTerms.some((term) => term.toLowerCase().includes(q))
      );
    });
  }, [query, onlyCoreTreaties, selectedWarId]);

  const filteredBattles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KEY_BATTLES.filter((b) => {
      if (selectedTheater !== 'all' && b.theater !== selectedTheater) return false;
      if (selectedWarId !== 'all' && b.warId !== selectedWarId) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.russianCommanders.toLowerCase().includes(q) ||
        b.ottomanCommanders.toLowerCase().includes(q)
      );
    });
  }, [query, selectedTheater, selectedWarId]);

  return (
    <div className="space-y-8">
      <div className="border-b border-stone-200 dark:border-slate-800 pb-6">
        <div className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
          Тематические справочники
        </div>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#0F2342] dark:text-slate-100">
          Хронология, личности, договоры и сражения
        </h1>
        <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-slate-400 max-w-3xl">
          Сводные систематизированные разделы для быстрого повторения дат, биографий полководцев, условий мирных
          договоров и ключевых битв XVI–XX веков.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap border-b border-stone-200 dark:border-slate-800 gap-2">
        {(
          [
            { id: 'timeline', label: 'Хронология войн (12)' },
            { id: 'figures', label: `Полководцы и личности (${HISTORICAL_FIGURES.length})` },
            { id: 'treaties', label: `Мирные договоры (${PEACE_TREATIES.length})` },
            { id: 'battles', label: `Ключевые сражения (${KEY_BATTLES.length})` }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabSwitch(tab.id)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#7A1C24] dark:border-[#D4AF37] text-[#0F2342] dark:text-[#D4AF37]'
                : 'border-transparent text-stone-600 dark:text-slate-400 hover:text-[#0F2342] dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. ХРОНОЛОГИЯ ВОЙН */}
      {activeTab === 'timeline' && (
        <div className="space-y-6">
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] divide-y divide-stone-200 dark:divide-slate-800">
            {WARS.map((war) => {
              return (
                <div key={war.id} className="p-5 sm:p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-mono text-sm font-bold text-[#7A1C24] dark:text-[#D4AF37] tabular-nums">
                        {war.years}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-slate-400">· {war.era}</span>
                      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0F2342] dark:text-slate-100">
                        {war.shortTitle}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenWar(war.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline shrink-0 cursor-pointer"
                    >
                      <span>Полный разбор</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-600 dark:text-slate-400">
                    <strong>Итог:</strong> {war.outcomes.treatySummary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 pt-2 border-t border-stone-100 dark:border-slate-800/80">
                    {war.course.yearlyEvents.map((ev, i) => (
                      <div key={i} className="text-xs sm:text-sm flex items-baseline gap-2.5">
                        <span className="font-mono font-semibold text-[#0F2342] dark:text-[#D4AF37] shrink-0 tabular-nums">
                          {ev.year}
                        </span>
                        <span className="text-stone-700 dark:text-slate-300">{ev.event}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. ПОЛКОВОДЦЫ И ИСТОРИЧЕСКИЕ ЛИЧНОСТИ */}
      {activeTab === 'figures' && (
        <div className="space-y-6">
          {/* Authentic Museum Archetype Portraits Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ArchivalImage
              src="/src/assets/images/portrait_field_marshal_1796815207384.jpg"
              alt="Исторический образ русского полководца XVIII века"
              caption="Обобщённый живописный образ русского фельдмаршала екатерининской эпохи — времени побед П. А. Румянцева, Г. А. Потёмкина и А. В. Суворова."
              aspectClass="aspect-[16/9]"
            />
            <ArchivalImage
              src="/src/assets/images/portrait_naval_admiral_1796815205948.jpg"
              alt="Исторический образ флотоводца XIX века"
              caption="Обобщённый живописный образ адмирала Черноморского флота XIX века — эпохи Ф. Ф. Ушакова, М. П. Лазарева, П. С. Нахимова и С. О. Макарова."
              aspectClass="aspect-[16/9]"
            />
          </div>

          {/* Filters */}
          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Имя, фамилия или звание..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[#0F2342] dark:focus:border-[#D4AF37]"
                aria-label="Поиск исторических личностей"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={selectedWarId}
                onChange={(e) => setSelectedWarId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                aria-label="Фильтр по войне"
              >
                <option value="all">Все 12 войн</option>
                {WARS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.years} — {w.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedSide}
                onChange={(e) => setSelectedSide(e.target.value as 'all' | FigureSide)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                aria-label="Фильтр по стороне"
              >
                <option value="all">Все стороны</option>
                <option value="russia">Российская империя / Русь</option>
                <option value="ottoman">Османская империя</option>
                <option value="allies">Союзники и другие державы</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredFigures.map((fig) => (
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
                          : 'Союзники'}
                    </div>
                    <h2 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">{fig.name}</h2>
                    <p className="text-xs font-medium text-[#7A1C24] dark:text-[#D4AF37]">{fig.rankOrTitle}</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-slate-300">
                  {fig.warIds.map((wId) => {
                    const war = WARS_BY_ID[wId];
                    if (!war) return null;
                    return (
                      <div key={wId}>
                        <button
                          type="button"
                          onClick={() => onOpenWar(wId)}
                          className="font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
                        >
                          {war.years}:
                        </button>{' '}
                        {fig.warRoles[wId]}
                      </div>
                    );
                  })}
                </div>

                <ul className="list-disc pl-5 space-y-1 text-xs text-stone-700 dark:text-slate-300">
                  {fig.achievements.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>

                <p className="text-xs text-stone-500 dark:text-slate-400 pt-2 border-t border-stone-100 dark:border-slate-800">
                  <strong>Значение:</strong> {fig.historicalSignificance} (<em>{fig.source}</em>)
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 3. МИРНЫЕ ДОГОВОРЫ */}
      {activeTab === 'treaties' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-5">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
                Дипломатические акты и мирные договоры
              </h2>
              <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                В разделе собраны как девять ключевых договоров курса отечественной истории (от Прутского трактата 1711 г.
                до Берлинского трактата 1878 г.), так и Бахчисарайский (1681), Константинопольский (1700),
                Адрианопольский (1713) и Брест-Литовский (1918) договоры.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Поиск по договору, городу или статье..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[#0F2342] dark:focus:border-[#D4AF37]"
                    aria-label="Поиск мирных договоров"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setOnlyCoreTreaties((v) => !v)}
                  className={`px-3 py-2 text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                    onlyCoreTreaties
                      ? 'bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] border-[#7A1C24] dark:border-[#D4AF37]'
                      : 'bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-200 border-stone-300 dark:border-slate-700'
                  }`}
                >
                  {onlyCoreTreaties ? 'Показаны 9 основных' : 'Только 9 основных договоров'}
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <ArchivalImage
                src="/src/assets/images/treaty_archival_document_1796815206885.jpg"
                alt="Дипломатический трактат с сургучной печатью"
                caption="Образ исторического мирного трактата XVIII века с государственной сургучной печатью."
                aspectClass="aspect-[16/10]"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredTreaties.map((t) => {
              const war = WARS_BY_ID[t.warId];
              return (
                <article
                  key={t.id}
                  className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono text-[#7A1C24] dark:text-[#D4AF37] font-semibold">
                      {t.date} · {t.place}
                      {t.featuredInCoreList ? ' · Основная программа' : ''}
                    </div>
                    {war && (
                      <button
                        type="button"
                        onClick={() => onOpenWar(war.id)}
                        className="text-xs font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        {war.shortTitle} →
                      </button>
                    )}
                  </div>

                  <h3 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">{t.name}</h3>
                  <p className="text-xs text-stone-600 dark:text-slate-400">
                    <strong>Участники:</strong> {t.participants.join(', ')}
                  </p>

                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700 dark:text-slate-300">
                    {t.keyTerms.map((term, i) => (
                      <li key={i} className="leading-relaxed">
                        {term}
                      </li>
                    ))}
                  </ul>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-stone-100 dark:border-slate-800 text-xs sm:text-sm">
                    <div>
                      <strong className="text-[#0F2342] dark:text-slate-100">Территориальный итог:</strong>{' '}
                      <span className="text-stone-700 dark:text-slate-300">{t.territorialResult}</span>
                    </div>
                    <div>
                      <strong className="text-[#0F2342] dark:text-slate-100">Дипломатическая оценка:</strong>{' '}
                      <span className="text-stone-700 dark:text-slate-300">{t.diplomaticAssessment}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. КЛЮЧЕВЫЕ СРАЖЕНИЯ */}
      {activeTab === 'battles' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ArchivalImage
              src="/src/assets/images/battle_naval_chesma_1796815207411.jpg"
              alt="Морское сражение парусных флотов в Эгейском море"
              caption="Военно-морское противостояние на Чёрном море и в Архипелаге: Чесма (1770), Калиакрия (1791), Синоп (1853)."
              aspectClass="aspect-[16/9]"
            />
            <ArchivalImage
              src="/src/assets/images/battle_shipka_pass_1796815207424.jpg"
              alt="Зимняя оборона горного перевала в Болгарии"
              caption="Балканский театр военных действий: переход через Балканы и оборона Шипкинского перевала (1877–1878)."
              aspectClass="aspect-[16/9]"
            />
          </div>

          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Название сражения, город или полководец..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[#0F2342] dark:focus:border-[#D4AF37]"
                aria-label="Поиск сражений"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={selectedWarId}
                onChange={(e) => setSelectedWarId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                aria-label="Фильтр сражений по войне"
              >
                <option value="all">Все 12 войн</option>
                {WARS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.years} — {w.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedTheater}
                onChange={(e) => setSelectedTheater(e.target.value as 'all' | BattleTheater)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                aria-label="Фильтр по театру действий"
              >
                <option value="all">Все театры и типы</option>
                <option value="Сухопутный">Сухопутные сражения</option>
                <option value="Морской">Морские сражения</option>
                <option value="Осада крепости">Осады и штурмы крепостей</option>
                <option value="Кавказский">Кавказский театр</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredBattles.map((b) => {
              const war = WARS_BY_ID[b.warId];
              return (
                <article
                  key={b.id}
                  className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-stone-500 dark:text-slate-400">
                      <span className="font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
                        {b.date} · {b.theater}
                      </span>
                      {war && (
                        <button
                          type="button"
                          onClick={() => onOpenWar(war.id)}
                          className="font-sans font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
                        >
                          {war.years} →
                        </button>
                      )}
                    </div>

                    <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">{b.name}</h3>
                    <p className="text-xs text-stone-600 dark:text-slate-400">
                      <strong>Место:</strong> {b.location}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-slate-400">
                      <strong>Командующие (Россия):</strong> {b.russianCommanders}
                      <br />
                      <strong>Командующие (Османская империя):</strong> {b.ottomanCommanders}
                    </p>
                    <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{b.course}</p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 dark:border-slate-800 text-xs space-y-1">
                    <div className="text-[#0F2342] dark:text-slate-100 font-semibold">Итог: {b.result}</div>
                    <div className="text-stone-600 dark:text-slate-400">Значение: {b.significance}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
