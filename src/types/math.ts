export type ModuleId =
  | 'dashboard'
  | 'curriculum'
  | 'geometry2d'
  | 'geometry3d'
  | 'trigonometry'
  | 'graphing'
  | 'matrix'
  | 'algebra'
  | 'numbers'
  | 'statistics'
  | 'calculus'
  | 'formulas'
  | 'constructor'
  | 'tutor'
  | 'quiz'
  | 'progress'
  | 'settings'
  | 'contact';

export type GradeBandId = 'g1-3' | 'g4-5' | 'g6-8' | 'g9-10' | 'g11-12' | 'university';

export type DifficultyLevel = 'Beginner' | 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';

export type LearningMode = 'learn' | 'visualize' | 'practice';

export interface GradeBand {
  id: GradeBandId;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  accent: string;
}

export interface PracticeItem {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface CurriculumTopic {
  id: string;
  gradeBand: GradeBandId;
  title: string;
  moduleId: ModuleId;
  difficulty: DifficultyLevel;
  prerequisites: string[];
  introduction: string;
  objectives: string[];
  definition: string;
  notation: string;
  example: {
    problem: string;
    steps: string[];
    answer: string;
  };
  practice: PracticeItem[];
}

export interface FormulaEntry {
  id: string;
  name: string;
  category:
    | 'Geometry'
    | 'Mensuration'
    | 'Algebra'
    | 'Trigonometry'
    | 'Coordinate Geometry'
    | 'Matrices'
    | 'Statistics'
    | 'Probability'
    | 'Calculus';
  gradeBand: GradeBandId;
  notation: string;
  variables: { symbol: string; meaning: string }[];
  explanation: string;
  example: {
    problem: string;
    solution: string;
  };
  applications: string[];
  moduleLink: ModuleId;
  calc?: {
    inputs: { key: string; label: string; defaultValue: number; min?: number; max?: number; step?: number }[];
    compute: (vals: Record<string, number>) => { label: string; value: string }[];
  };
}

export interface QuizQuestion {
  id: string;
  gradeBand: GradeBandId;
  topic: string;
  moduleId: ModuleId;
  difficulty: DifficultyLevel;
  type: 'mcq' | 'tf' | 'numerical';
  question: string;
  options?: string[];
  correctAnswer: string;
  tolerance?: number;
  steps: string[];
  hint: string;
}

export interface QuizResultRecord {
  id: string;
  date: string;
  title: string;
  topic: string;
  score: number;
  total: number;
  percentage: number;
  durationSec: number;
  weakTopics: string[];
}

export interface SavedConstruction {
  id: string;
  name: string;
  createdAt: string;
  data: string;
}

export interface AppSettings {
  angleUnit: 'deg' | 'rad';
  precision: number;
  animationSpeed: number;
  reducedMotion: boolean;
  showHintsByDefault: boolean;
}

export interface AppState {
  activeModule: ModuleId;
  selectedGrade: GradeBandId;
  completedTopics: string[];
  bookmarkedFormulas: string[];
  quizHistory: QuizResultRecord[];
  savedConstructions: SavedConstruction[];
  settings: AppSettings;
  xp: number;
}
