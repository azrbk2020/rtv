import Dexie, { Table } from 'dexie';
import { ActiveTestSession, TestResultRecord } from '../types/history';

export interface StudiedWarEntry {
  warId: string;
  studiedAt: number;
}

export interface BookmarkEntry {
  factId: string;
  warId: string;
  title: string;
  text: string;
  savedAt: number;
}

export interface WrongQuestionEntry {
  questionId: string;
  wrongCount: number;
  lastWrongAt: number;
}

export interface ActiveSessionEntry {
  id: string;
  session: ActiveTestSession;
}

export interface PreferenceEntry {
  key: string;
  value: string;
}

class HistoryAppDatabase extends Dexie {
  studiedWars!: Table<StudiedWarEntry, string>;
  bookmarks!: Table<BookmarkEntry, string>;
  testResults!: Table<TestResultRecord, number>;
  wrongQuestions!: Table<WrongQuestionEntry, string>;
  activeSession!: Table<ActiveSessionEntry, string>;
  preferences!: Table<PreferenceEntry, string>;

  constructor() {
    super('RussoTurkishWarsDB');
    this.version(1).stores({
      studiedWars: 'warId, studiedAt',
      bookmarks: 'factId, warId, savedAt',
      testResults: '++id, sessionId, mode, completedAt',
      wrongQuestions: 'questionId, lastWrongAt',
      activeSession: 'id',
      preferences: 'key'
    });
  }
}

export const db = new HistoryAppDatabase();
