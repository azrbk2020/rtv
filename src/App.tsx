import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAppStore } from './hooks/useAppStore';
import { WARS } from './data/wars';
import { ALL_QUESTIONS, QUESTIONS_BY_ID, shuffleArray } from './data/questions';
import { ActiveTestSession, Question } from './types/history';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OverviewView } from './components/OverviewView';
import { WarsCatalogView } from './components/WarsCatalogView';
import { WarDetailView } from './components/WarDetailView';
import { AtlasReferenceView, AtlasSubTab } from './components/AtlasReferenceView';
import { PracticeTrainerView } from './components/PracticeTrainerView';
import { ProgressView } from './components/ProgressView';

type AppView = 'overview' | 'theory' | 'war-detail' | 'atlas' | 'practice' | 'progress';

export default function App() {
  const {
    isReady,
    theme,
    toggleTheme,
    studiedWarIds,
    toggleStudiedWar,
    bookmarks,
    toggleBookmark,
    testResults,
    wrongQuestions,
    activeSession,
    saveActiveSession,
    recordCompletedTest,
    removeWrongQuestion,
    resetAllProgress
  } = useAppStore();

  const [view, setView] = useState<AppView>('overview');
  const [selectedWarId, setSelectedWarId] = useState<string>(WARS[0].id);
  const [atlasTab, setAtlasTab] = useState<AtlasSubTab>('timeline');
  const [atlasSearchQuery, setAtlasSearchQuery] = useState<string>('');
  const [practicePreselectedWarId, setPracticePreselectedWarId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateTo = (nextView: AppView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWar = (warId: string) => {
    setSelectedWarId(warId);
    navigateTo('war-detail');
  };

  const handleOpenAtlas = (tab: AtlasSubTab, query = '') => {
    setAtlasTab(tab);
    setAtlasSearchQuery(query);
    navigateTo('atlas');
  };

  const handleStartWarTest = (warId: string) => {
    setPracticePreselectedWarId(warId);
    navigateTo('practice');
  };

  const handleStartQuickExamOrResume = async () => {
    if (activeSession) {
      navigateTo('practice');
      return;
    }
    const picked = shuffleArray(ALL_QUESTIONS).slice(0, 20);
    const session: ActiveTestSession = {
      id: `sess-${Date.now()}`,
      mode: 'exam',
      title: 'Экзаменационный режим (20 вопросов · 20 минут)',
      questionIds: picked.map((q) => q.id),
      currentIndex: 0,
      answers: {},
      startedAt: Date.now(),
      timeLimitSeconds: 20 * 60,
      remainingSeconds: 20 * 60
    };
    await saveActiveSession(session);
    navigateTo('practice');
  };

  const handleStartMistakesSession = async () => {
    const pool = wrongQuestions
      .map((w) => QUESTIONS_BY_ID[w.questionId])
      .filter((q): q is Question => Boolean(q));
    if (pool.length === 0) return;

    const picked = shuffleArray(pool);
    const session: ActiveTestSession = {
      id: `sess-${Date.now()}`,
      mode: 'mistakes',
      title: `Работа над ошибками (${picked.length} вопр.)`,
      questionIds: picked.map((q) => q.id),
      currentIndex: 0,
      answers: {},
      startedAt: Date.now(),
      timeLimitSeconds: null,
      remainingSeconds: null
    };
    await saveActiveSession(session);
    navigateTo('practice');
  };

  const navItems: { id: AppView; label: string }[] = [
    { id: 'overview', label: 'Обзор' },
    { id: 'theory', label: 'Теория' },
    { id: 'atlas', label: 'Справочник' },
    { id: 'practice', label: 'Практика' },
    { id: 'progress', label: 'Прогресс' }
  ];

  const isNavActive = (id: AppView) => {
    if (id === 'theory' && view === 'war-detail') return true;
    return view === id;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#0B1220] text-stone-900 dark:text-slate-100 transition-colors">
      {/* Primary Single-Row 3-Zone Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200 dark:border-slate-800 bg-[#FBF9F5]/95 dark:bg-[#0B1220]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Title */}
          <button
            type="button"
            onClick={() => navigateTo('overview')}
            className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#0F2342] dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Русско-турецкие войны
          </button>

          {/* Center: 5 Single-line Nav Links */}
          <nav aria-label="Основная навигация" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`py-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isNavActive(item.id)
                    ? 'border-[#7A1C24] dark:border-[#D4AF37] text-[#7A1C24] dark:text-[#D4AF37]'
                    : 'border-transparent text-stone-700 dark:text-slate-300 hover:text-[#0F2342] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: 1 Primary CTA + Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleStartQuickExamOrResume()}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeSession ? 'Продолжить тест' : 'Экзамен'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 text-stone-700 dark:text-slate-200 border border-stone-300 dark:border-slate-700 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-stone-200 dark:border-slate-800 bg-[#FBF9F5] dark:bg-[#0B1220] px-4 py-4 space-y-3">
            <nav aria-label="Мобильная навигация" className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`px-3 py-2.5 text-left text-sm font-semibold border cursor-pointer ${
                    isNavActive(item.id)
                      ? 'border-[#7A1C24] dark:border-[#D4AF37] bg-[#F7F4EE] dark:bg-[#131C31] text-[#7A1C24] dark:text-[#D4AF37]'
                      : 'border-stone-200 dark:border-slate-800 text-stone-800 dark:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => void handleStartQuickExamOrResume()}
              className="w-full py-2.5 text-sm font-semibold bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] cursor-pointer"
            >
              {activeSession ? 'Продолжить тестирование' : 'Начать экзамен (20 вопросов)'}
            </button>
          </div>
        )}
      </header>

      {/* Secondary Workspace Utility Ribbon */}
      <div className="border-b border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#0D1628] px-4 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span>
              Изучено войн:{' '}
              <strong className="text-[#0F2342] dark:text-slate-200">
                {studiedWarIds.length}/{WARS.length}
              </strong>
            </span>
            <span>·</span>
            <span>
              Закладки: <strong className="text-[#0F2342] dark:text-slate-200">{bookmarks.length}</strong>
            </span>
            <span>·</span>
            <button
              type="button"
              onClick={() => navigateTo('progress')}
              className="hover:underline text-left cursor-pointer"
            >
              Ошибки для повтора:{' '}
              <strong className="text-[#7A1C24] dark:text-[#D4AF37]">{wrongQuestions.length}</strong>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => void toggleTheme()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-800 dark:text-slate-200 hover:border-[#0F2342] dark:hover:border-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'}
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Тёмная тема</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Светлая тема</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Offline Banner */}
      <OfflineIndicator />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {!isReady ? (
          <div className="py-16 text-center text-sm text-stone-500 dark:text-slate-400">
            Загрузка учебного архива...
          </div>
        ) : view === 'overview' ? (
          <OverviewView
            studiedWarIds={studiedWarIds}
            bookmarks={bookmarks}
            activeSession={activeSession}
            onOpenWar={handleOpenWar}
            onOpenTheoryCatalog={() => navigateTo('theory')}
            onOpenPractice={() => navigateTo('practice')}
            onResumeSession={() => navigateTo('practice')}
            onStartWarTest={handleStartWarTest}
            onToggleBookmark={(entry) => void toggleBookmark(entry)}
            onOpenAtlasSection={handleOpenAtlas}
          />
        ) : view === 'theory' ? (
          <WarsCatalogView
            studiedWarIds={studiedWarIds}
            onOpenWar={handleOpenWar}
            onToggleStudied={(warId) => void toggleStudiedWar(warId)}
            onStartWarTest={handleStartWarTest}
          />
        ) : view === 'war-detail' ? (
          <WarDetailView
            warId={selectedWarId}
            studiedWarIds={studiedWarIds}
            bookmarks={bookmarks}
            onBackToCatalog={() => navigateTo('theory')}
            onSelectWar={handleOpenWar}
            onToggleStudied={(warId) => void toggleStudiedWar(warId)}
            onToggleBookmark={(entry) => void toggleBookmark(entry)}
            onStartWarTest={handleStartWarTest}
            onOpenTreatyInAtlas={(treatyName) => handleOpenAtlas('treaties', treatyName)}
            onOpenFigureInAtlas={(figureName) => handleOpenAtlas('figures', figureName)}
          />
        ) : view === 'atlas' ? (
          <AtlasReferenceView
            initialTab={atlasTab}
            initialQuery={atlasSearchQuery}
            onOpenWar={handleOpenWar}
          />
        ) : view === 'practice' ? (
          <PracticeTrainerView
            activeSession={activeSession}
            wrongQuestions={wrongQuestions}
            preselectedWarId={practicePreselectedWarId}
            onSaveSession={saveActiveSession}
            onRecordCompletedTest={recordCompletedTest}
            onOpenWar={handleOpenWar}
            onClearPreselectedWar={() => setPracticePreselectedWarId(null)}
          />
        ) : (
          <ProgressView
            studiedWarIds={studiedWarIds}
            bookmarks={bookmarks}
            testResults={testResults}
            wrongQuestions={wrongQuestions}
            onToggleStudied={(warId) => void toggleStudiedWar(warId)}
            onRemoveBookmark={(entry) => void toggleBookmark(entry)}
            onOpenWar={handleOpenWar}
            onStartMistakesTest={() => void handleStartMistakesSession()}
            onRemoveWrongQuestion={(qId) => void removeWrongQuestion(qId)}
            onResetAll={resetAllProgress}
          />
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#0D1628] px-4 sm:px-6 py-6 text-xs text-stone-600 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <strong className="font-serif text-sm text-[#0F2342] dark:text-slate-200">
              Русско-турецкие войны: история противостояния (1568–1918)
            </strong>
            <span className="block sm:inline sm:ml-2">
              Образовательное PWA-приложение для системного изучения отечественной истории.
            </span>
          </div>
          <div className="font-mono text-stone-500 dark:text-slate-400 tabular-nums">
            12 войн · {ALL_QUESTIONS.length} тестов · Офлайн-архив
          </div>
        </div>
      </footer>
    </div>
  );
}
