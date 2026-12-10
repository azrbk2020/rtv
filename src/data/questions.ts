import { Question, QuestionCategory } from '../types/history';
import { QUESTIONS_DATES } from './questionsDates';
import { QUESTIONS_REASONS_GOALS } from './questionsReasonsGoals';
import { QUESTIONS_BATTLES } from './questionsBattles';
import { QUESTIONS_PERSONS } from './questionsPersons';
import { QUESTIONS_TREATIES } from './questionsTreaties';
import { QUESTIONS_OUTCOMES } from './questionsOutcomes';
import { QUESTIONS_COMPLEX } from './questionsComplex';

export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS_DATES,
  ...QUESTIONS_REASONS_GOALS,
  ...QUESTIONS_BATTLES,
  ...QUESTIONS_PERSONS,
  ...QUESTIONS_TREATIES,
  ...QUESTIONS_OUTCOMES,
  ...QUESTIONS_COMPLEX
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export const CATEGORY_LABELS: Record<QuestionCategory | 'all', string> = {
  all: 'Общий тест по всем войнам',
  dates: 'Даты и хронология',
  reasons: 'Причины русско-турецких войн',
  goals: 'Цели и задачи воюющих сторон',
  battles: 'Основные сражения и ход войн',
  persons: 'Исторические личности и полководцы',
  treaties: 'Мирные договоры и их условия',
  outcomes: 'Итоги и последствия войн',
  complex: 'Комплексные вопросы'
};

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
