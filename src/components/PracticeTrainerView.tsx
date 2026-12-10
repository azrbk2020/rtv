import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle
} from 'lucide-react';
import { WARS, WARS_BY_ID } from '../data/wars';
import { ALL_QUESTIONS, CATEGORY_LABELS, QUESTIONS_BY_ID, shuffleArray } from '../data/questions';
import { ActiveTestSession, Question, QuestionCategory, TestMode, TestResultRecord } from '../types/history';
import { WrongQuestionEntry } from '../db/storage';

interface PracticeTrainerViewProps {
  activeSession: ActiveTestSession | null;
  wrongQuestions: WrongQuestionEntry[];
  preselectedWarId?: string | null;
  onSaveSession: (session: ActiveTestSession | null) => Promise<void>;
  onRecordCompletedTest: (
    record: Omit<TestResultRecord, 'id'>,
    correctedIds?: string[]
  ) => Promise<TestResultRecord>;
  onOpenWar: (warId: string) => void;
  onClearPreselectedWar: () => void;
}

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г'] as const;

function computeGrade(percentage: number): 2 | 3 | 4 | 5 {
  if (percentage >= 85) return 5;
  if (percentage >= 70) return 4;
  if (percentage >= 50) return 3;
  return 2;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PracticeTrainerView: React.FC<PracticeTrainerViewProps> = ({
  activeSession,
  wrongQuestions,
  preselectedWarId,
  onSaveSession,
  onRecordCompletedTest,
  onOpenWar,
  onClearPreselectedWar
}) => {
  const [selectedWarId, setSelectedWarId] = useState<string>(WARS[0].id);
  const [warQuestionLimit, setWarQuestionLimit] = useState<number>(15);
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | 'all'>('dates');
  const [catQuestionLimit, setCatQuestionLimit] = useState<number>(15);
  const [comprehensiveLimit, setComprehensiveLimit] = useState<number>(25);

  const [completedResult, setCompletedResult] = useState<TestResultRecord | null>(null);
  const [confirmEarlyFinish, setConfirmEarlyFinish] = useState(false);

  useEffect(() => {
    if (preselectedWarId && WARS_BY_ID[preselectedWarId]) {
      setSelectedWarId(preselectedWarId);
      setCompletedResult(null);
      onClearPreselectedWar();
    }
  }, [preselectedWarId, onClearPreselectedWar]);

  const finishSession = useCallback(
    async (session: ActiveTestSession) => {
      let correctCount = 0;
      const wrongIds: string[] = [];
      const correctedIds: string[] = [];

      for (const qId of session.questionIds) {
        const q = QUESTIONS_BY_ID[qId];
        if (!q) continue;
        const chosen = session.answers[qId];
        if (chosen === q.correctIndex) {
          correctCount += 1;
          correctedIds.push(qId);
        } else {
          wrongIds.push(qId);
        }
      }

      const total = session.questionIds.length;
      const answeredCount = Object.keys(session.answers).length;
      const wrongCount = total - correctCount;
      const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const grade = computeGrade(percentage);
      const durationSeconds = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));

      const saved = await onRecordCompletedTest(
        {
          sessionId: session.id,
          mode: session.mode,
          title: session.title,
          completedAt: Date.now(),
          totalQuestions: total,
          answeredCount,
          correctCount,
          wrongCount,
          percentage,
          grade,
          durationSeconds,
          wrongQuestionIds: wrongIds,
          answersMap: session.answers
        },
        correctedIds
      );
      setConfirmEarlyFinish(false);
      setCompletedResult(saved);
    },
    [onRecordCompletedTest]
  );

  // Exam countdown timer
  useEffect(() => {
    if (!activeSession || activeSession.timeLimitSeconds === null || activeSession.remainingSeconds === null) {
      return;
    }

    if (activeSession.remainingSeconds <= 0) {
      void finishSession(activeSession);
      return;
    }

    const timer = window.setInterval(() => {
      const nextRemaining = Math.max(0, (activeSession.remainingSeconds ?? 1) - 1);
      if (nextRemaining <= 0) {
        void finishSession({ ...activeSession, remainingSeconds: 0 });
      } else {
        void onSaveSession({
          ...activeSession,
          remainingSeconds: nextRemaining
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeSession, finishSession, onSaveSession]);

  const startTest = async (mode: TestMode, title: string, pool: Question[], filterValue?: string, isExam = false) => {
    if (pool.length === 0) return;
    const picked = shuffleArray(pool);
    const session: ActiveTestSession = {
      id: `sess-${Date.now()}`,
      mode,
      title,
      filterValue,
      questionIds: picked.map((q) => q.id),
      currentIndex: 0,
      answers: {},
      startedAt: Date.now(),
      timeLimitSeconds: isExam ? 20 * 60 : null,
      remainingSeconds: isExam ? 20 * 60 : null
    };
    setCompletedResult(null);
    setConfirmEarlyFinish(false);
    await onSaveSession(session);
  };

  const handleStartWarTest = () => {
    const war = WARS_BY_ID[selectedWarId];
    const pool = ALL_QUESTIONS.filter((q) => q.warId === selectedWarId);
    const picked = shuffleArray(pool).slice(0, warQuestionLimit === 999 ? pool.length : warQuestionLimit);
    void startTest('war', `Тест: ${war?.shortTitle ?? selectedWarId}`, picked, selectedWarId);
  };

  const handleStartCategoryTest = () => {
    const pool =
      selectedCategory === 'all' ? ALL_QUESTIONS : ALL_QUESTIONS.filter((q) => q.category === selectedCategory);
    const picked = shuffleArray(pool).slice(0, catQuestionLimit);
    void startTest(
      'category',
      `Категория: ${CATEGORY_LABELS[selectedCategory]}`,
      picked,
      selectedCategory
    );
  };

  const handleStartComprehensive = () => {
    const picked = shuffleArray(ALL_QUESTIONS).slice(0, comprehensiveLimit);
    void startTest('comprehensive', `Комплексное тестирование (${picked.length} вопр.)`, picked);
  };

  const handleStartExam = () => {
    const picked = shuffleArray(ALL_QUESTIONS).slice(0, 20);
    void startTest('exam', 'Экзаменационный режим (20 вопросов · 20 минут)', picked, undefined, true);
  };

  const handleStartMistakes = () => {
    const pool = wrongQuestions
      .map((w) => QUESTIONS_BY_ID[w.questionId])
      .filter((q): q is Question => Boolean(q));
    if (pool.length === 0) return;
    void startTest('mistakes', `Работа над ошибками (${pool.length} вопр.)`, pool);
  };

  const handleAnswerSelect = async (optionIdx: number) => {
    if (!activeSession) return;
    const qId = activeSession.questionIds[activeSession.currentIndex];
    // In normal mode, lock answer once selected so immediate explanation is studied
    if (activeSession.mode !== 'exam' && activeSession.answers[qId] !== undefined) {
      return;
    }
    const updated: ActiveTestSession = {
      ...activeSession,
      answers: {
        ...activeSession.answers,
        [qId]: optionIdx
      }
    };
    await onSaveSession(updated);
  };

  const handleNextQuestion = async () => {
    if (!activeSession) return;
    if (activeSession.currentIndex < activeSession.questionIds.length - 1) {
      await onSaveSession({
        ...activeSession,
        currentIndex: activeSession.currentIndex + 1
      });
    } else {
      await finishSession(activeSession);
    }
  };

  const handlePrevQuestion = async () => {
    if (!activeSession || activeSession.currentIndex <= 0) return;
    await onSaveSession({
      ...activeSession,
      currentIndex: activeSession.currentIndex - 1
    });
  };

  const warQuestionsCount = useMemo(
    () => ALL_QUESTIONS.filter((q) => q.warId === selectedWarId).length,
    [selectedWarId]
  );

  // RESULTS VIEW
  if (completedResult && !activeSession) {
    const wrongDetails = completedResult.wrongQuestionIds
      .map((id) => ({
        question: QUESTIONS_BY_ID[id] as Question | undefined,
        selected: completedResult.answersMap[id] as number | undefined
      }))
      .filter((item): item is { question: Question; selected: number | undefined } => Boolean(item.question));

    return (
      <div className="space-y-8">
        <div className="border-b border-stone-200 dark:border-slate-800 pb-5">
          <div className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
            Результаты тестирования
          </div>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#0F2342] dark:text-slate-100">
            {completedResult.title}
          </h1>
        </div>

        {/* Summary Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-stone-200 dark:bg-slate-800 border border-stone-200 dark:border-slate-800">
          <div className="bg-white dark:bg-[#131C31] p-5">
            <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">Оценка</div>
            <div className="mt-1 font-mono text-4xl font-bold text-[#7A1C24] dark:text-[#D4AF37] tabular-nums">
              {completedResult.grade}
            </div>
          </div>
          <div className="bg-white dark:bg-[#131C31] p-5">
            <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">Результат</div>
            <div className="mt-1 font-mono text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
              {completedResult.percentage}%
            </div>
          </div>
          <div className="bg-white dark:bg-[#131C31] p-5">
            <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">Правильно</div>
            <div className="mt-1 font-mono text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {completedResult.correctCount} / {completedResult.totalQuestions}
            </div>
          </div>
          <div className="bg-white dark:bg-[#131C31] p-5">
            <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">Ошибки / пропуски</div>
            <div className="mt-1 font-mono text-3xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
              {completedResult.wrongCount}
            </div>
          </div>
          <div className="bg-white dark:bg-[#131C31] p-5">
            <div className="text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">Время</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
              {formatTimer(completedResult.durationSeconds)}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setCompletedResult(null)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Выбрать новый тест</span>
          </button>

          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={handleStartMistakes}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[#7A1C24] dark:border-[#D4AF37] text-[#7A1C24] dark:text-[#D4AF37] hover:bg-[#7A1C24] hover:text-white dark:hover:bg-[#D4AF37] dark:hover:text-[#0B1220] transition-colors cursor-pointer"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Повторить ошибки ({wrongQuestions.length})</span>
            </button>
          )}
        </div>

        {/* Detailed Breakdown of Mistakes */}
        {wrongDetails.length === 0 ? (
          <div className="border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 p-6 flex items-center gap-3 text-emerald-900 dark:text-emerald-200">
            <Award className="w-6 h-6 shrink-0" />
            <p className="text-sm font-medium">
              Безупречный результат! Все ответы даны верно — ни одной ошибки не допущено.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
              Разбор допущенных ошибок и пояснения
            </h2>
            {wrongDetails.map(({ question, selected }, idx) => {
              const war = question.warId !== 'general' ? WARS_BY_ID[question.warId] : undefined;
              return (
                <article
                  key={question.id}
                  className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
                      Ошибка {idx + 1} · {CATEGORY_LABELS[question.category]}
                    </span>
                    {war && (
                      <button
                        type="button"
                        onClick={() => onOpenWar(war.id)}
                        className="font-semibold text-[#0F2342] dark:text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        Изучить: {war.shortTitle} →
                      </button>
                    )}
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">
                    {question.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="p-3 border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-950 dark:text-rose-200">
                      <span className="text-xs uppercase tracking-wider font-semibold block mb-1">Ваш ответ:</span>
                      {selected !== undefined ? `${OPTION_LETTERS[selected]}) ${question.options[selected]}` : 'Ответ не выбран'}
                    </div>
                    <div className="p-3 border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200">
                      <span className="text-xs uppercase tracking-wider font-semibold block mb-1">
                        Правильный ответ:
                      </span>
                      {OPTION_LETTERS[question.correctIndex]}) {question.options[question.correctIndex]}
                    </div>
                  </div>

                  <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed bg-[#F7F4EE] dark:bg-[#0D1628] p-3.5 border border-stone-200 dark:border-slate-800">
                    <strong>Историческое пояснение:</strong> {question.explanation}
                    <span className="block mt-1 text-xs text-stone-500 dark:text-slate-400">
                      Источник: {question.source}
                    </span>
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ACTIVE TEST RUNNER
  if (activeSession) {
    const currentQuestionId = activeSession.questionIds[activeSession.currentIndex];
    const currentQuestion = QUESTIONS_BY_ID[currentQuestionId];
    const selectedOption = activeSession.answers[currentQuestionId];
    const isExam = activeSession.mode === 'exam';
    const hasAnswered = selectedOption !== undefined;
    const isLastQuestion = activeSession.currentIndex === activeSession.questionIds.length - 1;
    const answeredTotal = Object.keys(activeSession.answers).length;

    if (!currentQuestion) {
      return null;
    }

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Session Header */}
        <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
              {activeSession.title}
            </div>
            <div className="mt-1 text-sm font-mono text-[#0F2342] dark:text-slate-100 tabular-nums">
              Вопрос {activeSession.currentIndex + 1} из {activeSession.questionIds.length} · Отвечено: {answeredTotal}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isExam && activeSession.remainingSeconds !== null && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-sm font-bold border tabular-nums ${
                  activeSession.remainingSeconds < 120
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                    : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-[#0B1220] text-[#0F2342] dark:text-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimer(activeSession.remainingSeconds)}</span>
              </div>
            )}

            {!confirmEarlyFinish ? (
              <button
                type="button"
                onClick={() => setConfirmEarlyFinish(true)}
                className="px-3.5 py-1.5 text-xs font-semibold border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-200 hover:border-[#7A1C24] cursor-pointer"
              >
                Завершить досрочно
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void finishSession(activeSession)}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#7A1C24] text-white hover:opacity-90 cursor-pointer"
                >
                  Подтвердить завершение
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmEarlyFinish(false)}
                  className="px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-200 cursor-pointer"
                >
                  Отмена
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-stone-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#7A1C24] dark:bg-[#D4AF37] transition-all duration-300"
            style={{
              width: `${Math.round(((activeSession.currentIndex + 1) / activeSession.questionIds.length) * 100)}%`
            }}
          />
        </div>

        {/* Question Card */}
        <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 sm:p-8 space-y-6">
          <div className="text-xs font-mono text-stone-500 dark:text-slate-400">
            {CATEGORY_LABELS[currentQuestion.category]}
            {currentQuestion.warId !== 'general' && WARS_BY_ID[currentQuestion.warId]
              ? ` · ${WARS_BY_ID[currentQuestion.warId].shortTitle}`
              : ''}
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2342] dark:text-slate-100 leading-snug">
            {currentQuestion.question}
          </h2>

          {/* Options А, Б, В, Г */}
          <div className="space-y-3">
            {currentQuestion.options.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = currentQuestion.correctIndex === idx;

              let stateClasses =
                'border-stone-300 dark:border-slate-700 bg-[#FBF9F5] dark:bg-[#0B1220] hover:border-[#0F2342] dark:hover:border-[#D4AF37] text-stone-900 dark:text-slate-100';

              if (isExam && isSelected) {
                stateClasses =
                  'border-[#0F2342] dark:border-[#D4AF37] bg-[#0F2342]/5 dark:bg-[#D4AF37]/10 text-[#0F2342] dark:text-slate-100';
              } else if (!isExam && hasAnswered) {
                if (isCorrectOption) {
                  stateClasses =
                    'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                } else if (isSelected && !isCorrectOption) {
                  stateClasses =
                    'border-rose-600 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                } else {
                  stateClasses =
                    'border-stone-200 dark:border-slate-800 bg-stone-50 dark:bg-slate-900/40 text-stone-500 dark:text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!isExam && hasAnswered}
                  onClick={() => void handleAnswerSelect(idx)}
                  className={`w-full text-left p-4 border transition-colors flex items-start justify-between gap-3 ${stateClasses} ${
                    !isExam && hasAnswered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-sm font-bold shrink-0 mt-0.5">{OPTION_LETTERS[idx]}.</span>
                    <span className="text-sm sm:text-base leading-relaxed">{optionText}</span>
                  </div>

                  {!isExam && hasAnswered && isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Верно</span>
                    </span>
                  )}
                  {!isExam && hasAnswered && isSelected && !isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0 mt-0.5">
                      <XCircle className="w-4 h-4" />
                      <span>Неверно</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Immediate Explanation in Non-Exam Mode */}
          {!isExam && hasAnswered && (
            <div className="border border-stone-300 dark:border-slate-700 bg-[#F7F4EE] dark:bg-[#0D1628] p-4 sm:p-5 space-y-2">
              <div className="text-xs uppercase tracking-wider font-semibold text-[#0F2342] dark:text-[#D4AF37]">
                Историческое пояснение
              </div>
              <p className="text-sm text-stone-800 dark:text-slate-200 leading-relaxed">
                {currentQuestion.explanation}
              </p>
              <p className="text-xs text-stone-500 dark:text-slate-400">Источник: {currentQuestion.source}</p>
            </div>
          )}

          {/* Exam mode notice */}
          {isExam && (
            <p className="text-xs text-stone-500 dark:text-slate-400">
              Экзаменационный режим: правильность ответов и пояснения будут показаны после завершения экзамена. Вы
              можете возвращаться к вопросам и изменять выбранный вариант.
            </p>
          )}

          {/* Navigation Footer */}
          <div className="pt-4 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeSession.currentIndex === 0}
              onClick={() => void handlePrevQuestion()}
              className="px-4 py-2 text-xs font-semibold border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-slate-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              ← Предыдущий
            </button>

            <button
              type="button"
              disabled={!isExam && !hasAnswered}
              onClick={() => void handleNextQuestion()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{isLastQuestion ? 'Завершить и узнать результат' : 'Следующий вопрос'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MODE SELECTION HUB
  return (
    <div className="space-y-8">
      <div className="border-b border-stone-200 dark:border-slate-800 pb-6">
        <div className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
          Интерактивный тренажёр · {ALL_QUESTIONS.length} вопросов
        </div>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#0F2342] dark:text-slate-100">
          Практика и проверка знаний
        </h1>
        <p className="mt-2 text-sm sm:text-base text-stone-600 dark:text-slate-400 max-w-3xl">
          Выберите режим тестирования: проверка по конкретной войне, по тематическим категориям, комплексный тренинг
          или экзамен на время (20 вопросов за 20 минут). Формат: один вопрос — четыре варианта ответа — один правильный.
        </p>
      </div>

      {/* Mode Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mode 1: By Single War */}
        <section className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
              Режим 1 · Тест по отдельной войне
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
              Тематический контроль по войне
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Проверьте знание дат, полководцев, сражений и мирного договора выбранной русско-турецкой войны.
            </p>

            <div className="space-y-3 pt-2">
              <label className="block">
                <span className="text-xs font-semibold text-stone-700 dark:text-slate-300 block mb-1">
                  Выберите войну:
                </span>
                <select
                  value={selectedWarId}
                  onChange={(e) => setSelectedWarId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FBF9F5] dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                >
                  {WARS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.order}. {w.shortTitle}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-slate-400">
                <span>Доступно вопросов по войне: {warQuestionsCount}</span>
                <div className="flex items-center gap-1.5">
                  {[10, 15, 999].map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setWarQuestionLimit(lim)}
                      className={`px-2.5 py-1 border cursor-pointer ${
                        warQuestionLimit === lim
                          ? 'bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] border-[#0F2342] dark:border-[#D4AF37]'
                          : 'border-stone-300 dark:border-slate-700'
                      }`}
                    >
                      {lim === 999 ? 'Все' : `${lim} вопр.`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartWarTest}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Начать тест по войне</span>
          </button>
        </section>

        {/* Mode 2: By Category */}
        <section className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
              Режим 2 · Тест по категориям
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
              Сквозные тематические блоки
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Тренируйте конкретный аспект: хронологию, причины, цели, битвы, личности, договоры или итоги.
            </p>

            <div className="space-y-3 pt-2">
              <label className="block">
                <span className="text-xs font-semibold text-stone-700 dark:text-slate-300 block mb-1">
                  Категория вопросов:
                </span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as QuestionCategory | 'all')}
                  className="w-full px-3 py-2 text-sm bg-[#FBF9F5] dark:bg-[#0B1220] border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100"
                >
                  {(Object.keys(CATEGORY_LABELS) as Array<QuestionCategory | 'all'>).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center justify-between gap-2 text-xs text-stone-600 dark:text-slate-400">
                <span>Объём выборки:</span>
                <div className="flex items-center gap-1.5">
                  {[10, 15, 25].map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setCatQuestionLimit(lim)}
                      className={`px-2.5 py-1 border cursor-pointer ${
                        catQuestionLimit === lim
                          ? 'bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] border-[#0F2342] dark:border-[#D4AF37]'
                          : 'border-stone-300 dark:border-slate-700'
                      }`}
                    >
                      {lim} вопр.
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartCategoryTest}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Начать тест по категории</span>
          </button>
        </section>

        {/* Mode 3: Comprehensive Training */}
        <section className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
              Режим 3 · Комплексное тестирование
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
              Случайная выборка по всему курсу
            </h2>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Вопросы из всех 12 войн и всех категорий с мгновенной проверкой и разбором пояснений после каждого ответа.
            </p>
            <div className="flex items-center gap-2 pt-1 text-xs">
              <span className="text-stone-600 dark:text-slate-400">Количество вопросов:</span>
              {[15, 25, 40].map((lim) => (
                <button
                  key={lim}
                  type="button"
                  onClick={() => setComprehensiveLimit(lim)}
                  className={`px-3 py-1 border cursor-pointer ${
                    comprehensiveLimit === lim
                      ? 'bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] border-[#0F2342] dark:border-[#D4AF37]'
                      : 'bg-white dark:bg-[#0B1220] border-stone-300 dark:border-slate-700'
                  }`}
                >
                  {lim}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartComprehensive}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold border border-[#0F2342] dark:border-[#D4AF37] text-[#0F2342] dark:text-[#D4AF37] hover:bg-[#0F2342] hover:text-white dark:hover:bg-[#D4AF37] dark:hover:text-[#0B1220] transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Запустить комплексный тест</span>
          </button>
        </section>

        {/* Mode 4: Exam Mode */}
        <section className="border border-[#7A1C24]/50 dark:border-[#D4AF37]/50 bg-[#F7F4EE] dark:bg-[#131C31] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
              Режим 4 · Экзаменационный режим
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
              Итоговый экзамен (20 вопросов / 20 минут)
            </h2>
            <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
              Строгий контроль знаний с таймером. Правильные ответы и исторические пояснения скрыты до завершения
              экзамена; итог оценивается по пятибалльной шкале с полным разбором ошибок.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartExam}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 cursor-pointer"
          >
            <Clock className="w-4 h-4" />
            <span>Начать экзамен</span>
          </button>
        </section>
      </div>

      {/* Mode 5: Repeat Mistakes Bank */}
      <section className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
            <ShieldAlert className="w-4 h-4" />
            <span>Повторить ошибки</span>
          </div>
          <h3 className="font-serif text-xl font-bold text-[#0F2342] dark:text-slate-100">
            Банк вопросов с ошибками: {wrongQuestions.length}
          </h3>
          <p className="text-sm text-stone-600 dark:text-slate-400">
            {wrongQuestions.length > 0
              ? 'Пройдите персональную тренировку по вопросам, в которых ранее были допущены ошибки. Верный ответ автоматически исключает вопрос из списка ошибок.'
              : 'Ошибок пока нет — список формируется автоматически по мере прохождения тестов.'}
          </p>
        </div>

        <button
          type="button"
          disabled={wrongQuestions.length === 0}
          onClick={handleStartMistakes}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0F2342] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Повторить ошибки</span>
        </button>
      </section>
    </div>
  );
};
