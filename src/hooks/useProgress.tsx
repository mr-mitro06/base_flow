import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Question } from '../engine/generator.ts';
import {
  clearAppState,
  getTodayKey,
  loadAppState,
  saveAppState,
  type ActivityEntry,
  type AppState,
  type PracticeMode,
  type SessionSnapshot,
  type UserSettings,
} from '../utils/storage.ts';

export interface RecordOutcomeInput {
  question: Question;
  userAnswer: string;
  isCorrect: boolean;
  skipped: boolean;
  attempts: number;
  mode: PracticeMode;
  timeMs: number;
}

interface ProgressContextValue {
  state: AppState;
  recordOutcome: (input: RecordOutcomeInput) => void;
  toggleBookmark: (question: Question) => void;
  isBookmarked: (signature: string) => boolean;
  removeMistake: (signature: string) => void;
  clearMistakes: () => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  saveActiveSession: (session: SessionSnapshot | null) => void;
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const recordOutcome = useCallback((input: RecordOutcomeInput) => {
    setState((prev) => {
      const today = getTodayKey();
      const daily =
        prev.daily.date === today
          ? { ...prev.daily }
          : { date: today, completed: 0, correct: 0 };

      const countsAsAttempt = !input.skipped;
      const dirKey = input.question.direction;
      const prevDir = prev.stats.byDirection[dirKey] ?? {
        attempted: 0,
        correct: 0,
        totalMs: 0,
      };
      const prevDiff = prev.stats.byDifficulty[input.question.difficulty] ?? {
        attempted: 0,
        correct: 0,
      };

      const nextStreak = input.isCorrect ? prev.stats.currentStreak + 1 : 0;
      const nextBest = Math.max(prev.stats.bestStreak, nextStreak);

      const entry: ActivityEntry = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        from: input.question.from,
        to: input.question.to,
        direction: dirKey,
        difficulty: input.question.difficulty,
        source: input.question.source,
        answer: input.question.answer,
        userAnswer: input.userAnswer,
        isCorrect: input.isCorrect,
        skipped: input.skipped,
        attempts: input.attempts,
        mode: input.mode,
        timeMs: input.timeMs,
      };

      // Update mistakes list: remove when solved correctly on retry, add/bump when missed.
      let mistakes = prev.mistakes;
      if (input.isCorrect) {
        if (mistakes.some((m) => m.signature === input.question.signature)) {
          mistakes = mistakes.filter((m) => m.signature !== input.question.signature);
        }
      } else if (!input.skipped) {
        const existing = mistakes.find((m) => m.signature === input.question.signature);
        const updated = {
          signature: input.question.signature,
          from: input.question.from,
          to: input.question.to,
          direction: dirKey,
          difficulty: input.question.difficulty,
          source: input.question.source,
          answer: input.question.answer,
          lastUserAnswer: input.userAnswer,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
          timestamp: Date.now(),
        };
        mistakes = [
          updated,
          ...mistakes.filter((m) => m.signature !== input.question.signature),
        ].slice(0, 100);
      }

      if (!countsAsAttempt) {
        return {
          ...prev,
          stats: {
            ...prev.stats,
            currentStreak: 0,
            totalTimeMs: prev.stats.totalTimeMs + Math.max(0, input.timeMs),
          },
          recentActivity: [entry, ...prev.recentActivity].slice(0, 50),
        };
      }

      return {
        ...prev,
        daily: {
          ...daily,
          completed: daily.completed + 1,
          correct: daily.correct + (input.isCorrect ? 1 : 0),
        },
        stats: {
          totalAttempted: prev.stats.totalAttempted + 1,
          totalCorrect: prev.stats.totalCorrect + (input.isCorrect ? 1 : 0),
          currentStreak: nextStreak,
          bestStreak: nextBest,
          totalTimeMs: prev.stats.totalTimeMs + Math.max(0, input.timeMs),
          byDirection: {
            ...prev.stats.byDirection,
            [dirKey]: {
              attempted: prevDir.attempted + 1,
              correct: prevDir.correct + (input.isCorrect ? 1 : 0),
              totalMs: prevDir.totalMs + Math.max(0, input.timeMs),
            },
          },
          byDifficulty: {
            ...prev.stats.byDifficulty,
            [input.question.difficulty]: {
              attempted: prevDiff.attempted + 1,
              correct: prevDiff.correct + (input.isCorrect ? 1 : 0),
            },
          },
        },
        recentActivity: [entry, ...prev.recentActivity].slice(0, 50),
        mistakes,
      };
    });
  }, []);

  const toggleBookmark = useCallback((question: Question) => {
    setState((prev) => {
      const exists = prev.bookmarks.some((b) => b.signature === question.signature);
      const bookmarks = exists
        ? prev.bookmarks.filter((b) => b.signature !== question.signature)
        : [
            {
              signature: question.signature,
              from: question.from,
              to: question.to,
              direction: question.direction,
              difficulty: question.difficulty,
              source: question.source,
              answer: question.answer,
              savedAt: Date.now(),
            },
            ...prev.bookmarks,
          ].slice(0, 100);
      return { ...prev, bookmarks };
    });
  }, []);

  const isBookmarked = useCallback(
    (signature: string) => state.bookmarks.some((b) => b.signature === signature),
    [state.bookmarks],
  );

  const removeMistake = useCallback((signature: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.signature !== signature),
    }));
  }, []);

  const clearMistakes = useCallback(() => {
    setState((prev) => ({ ...prev, mistakes: [] }));
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const saveActiveSession = useCallback((session: SessionSnapshot | null) => {
    setState((prev) => ({
      ...prev,
      activeSession: session,
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(clearAppState());
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      recordOutcome,
      toggleBookmark,
      isBookmarked,
      removeMistake,
      clearMistakes,
      updateSettings,
      saveActiveSession,
      resetAllProgress,
    }),
    [
      state,
      recordOutcome,
      toggleBookmark,
      isBookmarked,
      removeMistake,
      clearMistakes,
      updateSettings,
      saveActiveSession,
      resetAllProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
