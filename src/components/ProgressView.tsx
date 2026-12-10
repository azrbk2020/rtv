import React, { useMemo, useState } from 'react';
import { BookmarkX, CheckCircle2, Circle, RotateCcw, Trash2 } from 'lucide-react';
import { WARS, WARS_BY_ID } from '../data/wars';
import { QUESTIONS_BY_ID } from '../data/questions';
import { BookmarkEntry, WrongQuestionEntry } from '../db/storage';
import { TestResultRecord } from '../types/history';

interface ProgressViewProps {
  studiedWarIds: string[];
  bookmarks: BookmarkEntry[];
  testResults: TestResultRecord[];
  wrongQuestions: WrongQuestionEntry[];
  onToggleStudied: (warId: string) => void;
  onRemoveBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onOpenWar: (warId: string) => void;
  onStartMistakesTest: () => void;
  onRemoveWrongQuestion: (questionId: string) => void;
  onResetAll: () => Promise<void>;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  studiedWarIds,
  bookmarks,
  testResults,
  wrongQuestions,
  onToggleStudied,
  onRemoveBookmark,
  onOpenWar,
  onStartMistakesTest,
  onRemoveWrongQuestion,
  onResetAll
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const avgScore = useMemo(() => {
    if (testResults.length === 0) return 0;
    const sum = testResults.reduce((acc, r) => acc + r.percentage, 0);
    return Math.round(sum / testResults.length);
  }, [testResults]);

  const studyPercent = Math.round((studiedWarIds.length / WARS.length) * 100);

  return (
    <div className="space-y-10">
      <div className="border-b border-stone-200 dark:border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.14em] font-semibold text-[#7A1C24] dark:text-[#D4AF37]">
            Персональный журнал обучения
          </div>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#0F2342] dark:text-slate-100">
            Прогресс, закладки и статистика
          </h1>
        </div>

        {/* Two-step inline reset confirmation */}
        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-stone-300 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:border-rose-600 hover:text-rose-700 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Сбросить статистику</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 px-3 py-2">
              <span className="text-xs text-rose-900 dark:text-rose-200">Очистить весь прогресс?</span>
              <button
                type="button"
                onClick={async () => {
                  await onResetAll();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold bg-rose-700 text-white cursor-pointer"
              >
                Да, сбросить
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 text-xs border border-stone-300 dark:border-slate-700 bg-white dark:bg-[#0B1220] text-stone-700 dark:text-slate-200 cursor-pointer"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 dark:bg-slate-800 border border-stone-200 dark:border-slate-800">
        <div className="bg-white dark:bg-[#131C31] p-5">
          <div className="font-mono text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
            {studiedWarIds.length} / {WARS.length}
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Изучено войн ({studyPercent}%)
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] p-5">
          <div className="font-mono text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
            {testResults.length}
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Пройдено тестирований
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] p-5">
          <div className="font-mono text-3xl font-bold text-[#7A1C24] dark:text-[#D4AF37] tabular-nums">
            {avgScore}%
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Средний балл по тестам
          </div>
        </div>
        <div className="bg-white dark:bg-[#131C31] p-5">
          <div className="font-mono text-3xl font-bold text-[#0F2342] dark:text-slate-100 tabular-nums">
            {bookmarks.length}
          </div>
          <div className="mt-1 text-xs uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Фактов в закладках
          </div>
        </div>
      </div>

      {/* Studied Wars Checklist */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
            Учёт изученных войн
          </h2>
          <span className="font-mono text-xs text-stone-500 dark:text-slate-400 tabular-nums">{studyPercent}%</span>
        </div>
        <div className="w-full h-2 bg-stone-200 dark:bg-slate-800">
          <div className="h-full bg-emerald-700 dark:bg-emerald-500 transition-all" style={{ width: `${studyPercent}%` }} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {WARS.map((w) => {
            const studied = studiedWarIds.includes(w.id);
            return (
              <div
                key={w.id}
                className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-3.5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onOpenWar(w.id)}
                  className="text-left text-sm font-medium text-[#0F2342] dark:text-slate-100 hover:underline cursor-pointer"
                >
                  {w.shortTitle}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleStudied(w.id)}
                  className="shrink-0 text-stone-500 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
                  aria-label={studied ? `Снять отметку с ${w.shortTitle}` : `Отметить ${w.shortTitle} изученной`}
                >
                  {studied ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bookmarks */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
          Закладки: сохранённые факты ({bookmarks.length})
        </h2>
        {bookmarks.length === 0 ? (
          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-5 text-sm text-stone-600 dark:text-slate-400">
            У вас пока нет сохранённых закладок. Сохраняйте важные исторические факты со страниц войн или из блока
            «Исторический факт дня».
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookmarks.map((b) => {
              const war = WARS_BY_ID[b.warId];
              return (
                <article
                  key={b.factId}
                  className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    {war && (
                      <button
                        type="button"
                        onClick={() => onOpenWar(war.id)}
                        className="text-xs font-mono font-semibold text-[#7A1C24] dark:text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        {war.shortTitle}
                      </button>
                    )}
                    <h3 className="mt-1 font-serif text-lg font-bold text-[#0F2342] dark:text-slate-100">
                      {b.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">{b.text}</p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onRemoveBookmark({
                          factId: b.factId,
                          warId: b.warId,
                          title: b.title,
                          text: b.text
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <BookmarkX className="w-3.5 h-3.5" />
                      <span>Удалить из закладок</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Wrong Questions Bank */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
            Банк ошибок для повторения ({wrongQuestions.length})
          </h2>
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={onStartMistakesTest}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#7A1C24] dark:bg-[#D4AF37] text-white dark:text-[#0B1220] hover:opacity-90 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Пройти работу над ошибками</span>
            </button>
          )}
        </div>

        {wrongQuestions.length === 0 ? (
          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-5 text-sm text-stone-600 dark:text-slate-400">
            Список ошибок пуст. Здесь появляются вопросы, на которые были даны неверные ответы.
          </div>
        ) : (
          <div className="border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31] divide-y divide-stone-200 dark:divide-slate-800">
            {wrongQuestions.map((entry) => {
              const q = QUESTIONS_BY_ID[entry.questionId];
              if (!q) return null;
              return (
                <div key={entry.questionId} className="p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[#0F2342] dark:text-slate-100">{q.question}</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                      Верный ответ: {q.options[q.correctIndex]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveWrongQuestion(entry.questionId)}
                    className="text-xs text-stone-500 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-400 shrink-0 cursor-pointer"
                  >
                    Убрать
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed Tests History */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#0F2342] dark:text-slate-100">
          История тестирований ({testResults.length})
        </h2>
        {testResults.length === 0 ? (
          <div className="border border-stone-200 dark:border-slate-800 bg-[#F7F4EE] dark:bg-[#131C31] p-5 text-sm text-stone-600 dark:text-slate-400">
            Завершённых тестов пока нет. Перейдите в раздел «Практика», чтобы пройти первое тестирование.
          </div>
        ) : (
          <div className="overflow-x-auto border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#131C31]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F4EE] dark:bg-[#0D1628] border-b border-stone-200 dark:border-slate-800 text-xs uppercase tracking-wider text-stone-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4">Тест</th>
                  <th className="py-3 px-4">Дата</th>
                  <th className="py-3 px-4">Верно</th>
                  <th className="py-3 px-4">Результат</th>
                  <th className="py-3 px-4">Оценка</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-slate-800 tabular-nums">
                {testResults.map((res) => (
                  <tr key={res.id ?? res.sessionId}>
                    <td className="py-3 px-4 font-medium text-[#0F2342] dark:text-slate-100">{res.title}</td>
                    <td className="py-3 px-4 text-xs text-stone-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(res.completedAt).toLocaleDateString('ru-RU')}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {res.correctCount}/{res.totalQuestions}
                    </td>
                    <td className="py-3 px-4 font-mono">{res.percentage}%</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#7A1C24] dark:text-[#D4AF37]">
                      {res.grade}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
