import { useCallback, useEffect, useState } from 'react';
import { BookmarkEntry, db, WrongQuestionEntry } from '../db/storage';
import { ActiveTestSession, TestResultRecord } from '../types/history';

export type ThemeMode = 'light' | 'dark';

export function useAppStore() {
  const [studiedWarIds, setStudiedWarIds] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [testResults, setTestResults] = useState<TestResultRecord[]>([]);
  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestionEntry[]>([]);
  const [activeSession, setActiveSession] = useState<ActiveTestSession | null>(null);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [isReady, setIsReady] = useState(false);

  const loadAll = useCallback(async () => {
    const [studied, savedBookmarks, results, wrongs, sessionRow, themePref] = await Promise.all([
      db.studiedWars.toArray(),
      db.bookmarks.orderBy('savedAt').reverse().toArray(),
      db.testResults.orderBy('completedAt').reverse().toArray(),
      db.wrongQuestions.orderBy('lastWrongAt').reverse().toArray(),
      db.activeSession.get('current'),
      db.preferences.get('theme')
    ]);

    setStudiedWarIds(studied.map((s) => s.warId));
    setBookmarks(savedBookmarks);
    setTestResults(results);
    setWrongQuestions(wrongs);
    setActiveSession(sessionRow ? sessionRow.session : null);

    const resolvedTheme: ThemeMode = themePref?.value === 'dark' ? 'dark' : 'light';
    setTheme(resolvedTheme);
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
    setIsReady(true);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const toggleTheme = useCallback(async () => {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    await db.preferences.put({ key: 'theme', value: next });
  }, [theme]);

  const toggleStudiedWar = useCallback(async (warId: string) => {
    const existing = await db.studiedWars.get(warId);
    if (existing) {
      await db.studiedWars.delete(warId);
      setStudiedWarIds((prev) => prev.filter((id) => id !== warId));
    } else {
      await db.studiedWars.put({ warId, studiedAt: Date.now() });
      setStudiedWarIds((prev) => [...prev, warId]);
    }
  }, []);

  const toggleBookmark = useCallback(async (entry: Omit<BookmarkEntry, 'savedAt'>) => {
    const existing = await db.bookmarks.get(entry.factId);
    if (existing) {
      await db.bookmarks.delete(entry.factId);
      setBookmarks((prev) => prev.filter((b) => b.factId !== entry.factId));
    } else {
      const fullEntry: BookmarkEntry = { ...entry, savedAt: Date.now() };
      await db.bookmarks.put(fullEntry);
      setBookmarks((prev) => [fullEntry, ...prev]);
    }
  }, []);

  const saveActiveSession = useCallback(async (session: ActiveTestSession | null) => {
    setActiveSession(session);
    if (session) {
      await db.activeSession.put({ id: 'current', session });
    } else {
      await db.activeSession.delete('current');
    }
  }, []);

  const recordCompletedTest = useCallback(
    async (record: Omit<TestResultRecord, 'id'>, correctedIds: string[] = []) => {
      const id = await db.testResults.add(record);
      const saved: TestResultRecord = { ...record, id };
      setTestResults((prev) => [saved, ...prev]);

      // Update wrongQuestions store
      const now = Date.now();
      for (const qId of record.wrongQuestionIds) {
        const existing = await db.wrongQuestions.get(qId);
        await db.wrongQuestions.put({
          questionId: qId,
          wrongCount: existing ? existing.wrongCount + 1 : 1,
          lastWrongAt: now
        });
      }
      if (correctedIds.length > 0) {
        await db.wrongQuestions.bulkDelete(correctedIds);
      }
      const updatedWrongs = await db.wrongQuestions.orderBy('lastWrongAt').reverse().toArray();
      setWrongQuestions(updatedWrongs);

      await db.activeSession.delete('current');
      setActiveSession(null);
      return saved;
    },
    []
  );

  const removeWrongQuestion = useCallback(async (questionId: string) => {
    await db.wrongQuestions.delete(questionId);
    setWrongQuestions((prev) => prev.filter((w) => w.questionId !== questionId));
  }, []);

  const resetAllProgress = useCallback(async () => {
    await Promise.all([
      db.studiedWars.clear(),
      db.bookmarks.clear(),
      db.testResults.clear(),
      db.wrongQuestions.clear(),
      db.activeSession.clear()
    ]);
    setStudiedWarIds([]);
    setBookmarks([]);
    setTestResults([]);
    setWrongQuestions([]);
    setActiveSession(null);
  }, []);

  return {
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
  };
}
