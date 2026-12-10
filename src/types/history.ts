export type EraLabel = 'XVI век' | 'XVII век' | 'XVIII век' | 'XIX век' | 'XX век';

export interface WarStage {
  title: string;
  period: string;
  description: string;
}

export interface WarYearEvent {
  year: string;
  event: string;
}

export interface WarKeyFact {
  id: string;
  warId: string;
  title: string;
  text: string;
}

export interface War {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  years: string;
  startYear: number;
  endYear: number;
  era: EraLabel;
  heroImage: string;
  imageCaption: string;
  generalInfo: {
    name: string;
    years: string;
    russianMonarchs: string;
    ottomanSultans: string;
    participants: string[];
    internationalContext: string;
  };
  causes: {
    political: string;
    territorial: string;
    economic: string;
    religiousAndGeopolitical: string;
    immediatePretext: string;
  };
  goals: {
    summary: string;
    russianGoals: string[];
    ottomanGoals: string[];
  };
  course: {
    summary: string;
    stages: WarStage[];
    yearlyEvents: WarYearEvent[];
    landAndNavalOps: string;
    alliesRole: string;
  };
  figureIds: string[];
  outcomes: {
    militaryResult: string;
    diplomaticOutcome: string;
    treatyId?: string;
    treatySummary: string;
    territorialChanges: string;
    politicalConsequences: string;
    economicConsequences: string;
    internationalStanding: string;
  };
  significance: {
    foreignPolicy: string;
    blackSeaAndBalkans: string;
    peoplesFate: string;
    balanceOfPower: string;
    internationalRelations: string;
    historiographicalNote?: string;
  };
  sources: string[];
  keyFacts: WarKeyFact[];
}

export type FigureSide = 'russia' | 'ottoman' | 'allies';
export type FigureRoleCategory = 'monarch' | 'commander' | 'admiral' | 'statesman';

export interface HistoricalFigure {
  id: string;
  name: string;
  lifeYears: string;
  side: FigureSide;
  category: FigureRoleCategory;
  rankOrTitle: string;
  warIds: string[];
  warRoles: Record<string, string>;
  achievements: string[];
  historicalSignificance: string;
  source: string;
}

export interface PeaceTreaty {
  id: string;
  name: string;
  date: string;
  year: number;
  warId: string;
  place: string;
  participants: string[];
  keyTerms: string[];
  territorialResult: string;
  diplomaticAssessment: string;
  featuredInCoreList: boolean;
  source: string;
}

export type BattleTheater = 'Сухопутный' | 'Морской' | 'Осада крепости' | 'Кавказский';

export interface KeyBattle {
  id: string;
  name: string;
  date: string;
  year: number;
  warId: string;
  location: string;
  theater: BattleTheater;
  russianCommanders: string;
  ottomanCommanders: string;
  course: string;
  result: string;
  significance: string;
  source: string;
}

export type QuestionCategory =
  | 'dates'
  | 'reasons'
  | 'goals'
  | 'battles'
  | 'persons'
  | 'treaties'
  | 'outcomes'
  | 'complex';

export interface Question {
  id: string;
  warId: string; // war id or 'general'
  category: QuestionCategory;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source: string;
}

export type TestMode = 'war' | 'category' | 'comprehensive' | 'exam' | 'mistakes';

export interface TestSessionAnswer {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
}

export interface ActiveTestSession {
  id: string;
  mode: TestMode;
  title: string;
  filterValue?: string;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, number>;
  startedAt: number;
  timeLimitSeconds: number | null;
  remainingSeconds: number | null;
}

export interface TestResultRecord {
  id?: number;
  sessionId: string;
  mode: TestMode;
  title: string;
  completedAt: number;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  percentage: number;
  grade: 2 | 3 | 4 | 5;
  durationSeconds: number;
  wrongQuestionIds: string[];
  answersMap: Record<string, number>;
}
