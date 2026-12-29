import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppSettings,
  AppState,
  GradeBandId,
  ModuleId,
  QuizResultRecord,
  SavedConstruction,
} from '../types/math';

const STORAGE_KEY = 'mathverse3d_state_v1';

const DEFAULT_SETTINGS: AppSettings = {
  angleUnit: 'deg',
  precision: 3,
  animationSpeed: 1,
  reducedMotion: false,
  showHintsByDefault: true,
};

const DEFAULT_STATE: AppState = {
  activeModule: 'dashboard',
  selectedGrade: 'g9-10',
  completedTopics: [],
  bookmarkedFormulas: ['pythagoras', 'quadratic-formula'],
  quizHistory: [],
  savedConstructions: [],
  settings: DEFAULT_SETTINGS,
  xp: 0,
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue extends AppState {
  setActiveModule: (moduleId: ModuleId) => void;
  setSelectedGrade: (grade: GradeBandId) => void;
  toggleTopicComplete: (topicId: string) => void;
  toggleBookmarkFormula: (formulaId: string) => void;
  addQuizResult: (result: Omit<QuizResultRecord, 'id' | 'date'>) => void;
  saveConstruction: (name: string, data: string) => void;
  deleteConstruction: (id: string) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetAllProgress: () => void;
  importStateJson: (json: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or unavailable; ignore gracefully
    }
  }, [state]);

  useEffect(() => {
    if (state.settings.reducedMotion) {
      document.documentElement.classList.add('mv-reduced-motion');
    } else {
      document.documentElement.classList.remove('mv-reduced-motion');
    }
  }, [state.settings.reducedMotion]);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      setActiveModule: (activeModule) => setState((s) => ({ ...s, activeModule })),
      setSelectedGrade: (selectedGrade) => setState((s) => ({ ...s, selectedGrade })),
      toggleTopicComplete: (topicId) =>
        setState((s) => {
          const exists = s.completedTopics.includes(topicId);
          const completedTopics = exists
            ? s.completedTopics.filter((id) => id !== topicId)
            : [...s.completedTopics, topicId];
          const xp = Math.max(0, s.xp + (exists ? -50 : 50));
          return { ...s, completedTopics, xp };
        }),
      toggleBookmarkFormula: (formulaId) =>
        setState((s) => ({
          ...s,
          bookmarkedFormulas: s.bookmarkedFormulas.includes(formulaId)
            ? s.bookmarkedFormulas.filter((id) => id !== formulaId)
            : [...s.bookmarkedFormulas, formulaId],
        })),
      addQuizResult: (record) =>
        setState((s) => {
          const full: QuizResultRecord = {
            ...record,
            id: `q-${Date.now()}`,
            date: new Date().toISOString(),
          };
          const bonus = Math.round(record.percentage * 1.5);
          return {
            ...s,
            quizHistory: [full, ...s.quizHistory].slice(0, 50),
            xp: s.xp + bonus,
          };
        }),
      saveConstruction: (name, data) =>
        setState((s) => {
          const item: SavedConstruction = {
            id: `c-${Date.now()}`,
            name: name.trim() || `Construction ${s.savedConstructions.length + 1}`,
            createdAt: new Date().toISOString(),
            data,
          };
          return {
            ...s,
            savedConstructions: [item, ...s.savedConstructions].slice(0, 20),
            xp: s.xp + 25,
          };
        }),
      deleteConstruction: (id) =>
        setState((s) => ({
          ...s,
          savedConstructions: s.savedConstructions.filter((c) => c.id !== id),
        })),
      updateSettings: (partial) =>
        setState((s) => ({
          ...s,
          settings: { ...s.settings, ...partial },
        })),
      resetAllProgress: () =>
        setState({
          ...DEFAULT_STATE,
          activeModule: state.activeModule,
        }),
      importStateJson: (json) => {
        try {
          const parsed = JSON.parse(json) as Partial<AppState>;
          if (typeof parsed !== 'object' || !parsed) return false;
          setState((s) => ({
            ...s,
            ...parsed,
            settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
          }));
          return true;
        } catch {
          return false;
        }
      },
    }),
    [state]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
