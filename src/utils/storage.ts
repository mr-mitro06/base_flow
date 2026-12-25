import type { Base, DirectionKey } from '../engine/converter.ts';
import type { Difficulty } from '../engine/difficulty.ts';
import type { DirectionStats, MistakeRecord, Question } from '../engine/generator.ts';

export type PracticeMode = 'quick' | 'endless' | 'challenge' | 'custom' | 'review';

export interface ActivityEntry {
  id: string;
  timestamp: number;
  from: Base;
  to: Base;
  direction: DirectionKey;
  difficulty: Difficulty;
  source: string;
  answer: string;
  userAnswer: string;
  isCorrect: boolean;
  skipped: boolean;
  attempts: number;
  mode: PracticeMode;
  timeMs: number;
}

export interface BookmarkRecord {
  signature: string;
  from: Base;
  to: Base;
  direction: DirectionKey;
  difficulty: Difficulty;
  source: string;
  answer: string;
  savedAt: number;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD in local time
  completed: number;
  correct: number;
}

export interface UserSettings {
  dailyGoal: number;
  adaptiveEnabled: boolean;
  defaultDifficulty: Difficulty | 'mixed';
  autoAdvance: boolean;
  autoAdvanceMs: number;
}

export interface ProgressStats {
  totalAttempted: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
  totalTimeMs: number;
  byDirection: Partial<Record<DirectionKey, DirectionStats>>;
  byDifficulty: Partial<Record<Difficulty, { attempted: number; correct: number }>>;
}

export interface SessionConfig {
  mode: PracticeMode;
  from: Base | 'mixed';
  to: Base | 'mixed';
  difficulty: Difficulty | 'mixed';
  totalQuestions: number | null; // null for endless
  durationSec?: number; // challenge mode timer
  adaptive: boolean;
  presetQueue?: Question[];
}

export interface SessionSnapshot {
  id: string;
  config: SessionConfig;
  startedAt: number;
  endsAt?: number;
  currentIndex: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  usedSignatures: string[];
  currentQuestion: Question;
  completed: boolean;
}

export interface AppState {
  version: 1;
  settings: UserSettings;
  stats: ProgressStats;
  daily: DailyProgress;
  recentActivity: ActivityEntry[];
  mistakes: MistakeRecord[];
  bookmarks: BookmarkRecord[];
  activeSession: SessionSnapshot | null;
}

export const STORAGE_KEY = 'baseflow_state_v1';

export function getTodayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState(): AppState {
  return {
    version: 1,
    settings: {
      dailyGoal: 20,
      adaptiveEnabled: true,
      defaultDifficulty: 'mixed',
      autoAdvance: true,
      autoAdvanceMs: 1600,
    },
    stats: {
      totalAttempted: 0,
      totalCorrect: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalTimeMs: 0,
      byDirection: {},
      byDifficulty: {},
    },
    daily: {
      date: getTodayKey(),
      completed: 0,
      correct: 0,
    },
    recentActivity: [],
    mistakes: [],
    bookmarks: [],
    activeSession: null,
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || parsed.version !== 1) return createDefaultState();

    const base = createDefaultState();
    const today = getTodayKey();
    const daily =
      parsed.daily && parsed.daily.date === today
        ? {
            date: today,
            completed: Number.isFinite(parsed.daily.completed) ? parsed.daily.completed : 0,
            correct: Number.isFinite(parsed.daily.correct) ? parsed.daily.correct : 0,
          }
        : base.daily;

    return {
      version: 1,
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
        dailyGoal: Math.min(200, Math.max(1, Number(parsed.settings?.dailyGoal) || 20)),
      },
      stats: {
        ...base.stats,
        ...(parsed.stats ?? {}),
        byDirection: parsed.stats?.byDirection ?? {},
        byDifficulty: parsed.stats?.byDifficulty ?? {},
      },
      daily,
      recentActivity: Array.isArray(parsed.recentActivity)
        ? parsed.recentActivity.slice(0, 50)
        : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 100) : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.slice(0, 100) : [],
      activeSession: parsed.activeSession ?? null,
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode failures without breaking practice flow.
  }
}

export function clearAppState(): AppState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  }
  return createDefaultState();
}
