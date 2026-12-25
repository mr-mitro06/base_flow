import { ALL_DIRECTIONS, type DirectionInfo, type DirectionKey } from '../engine/converter.ts';
import type { ProgressStats } from './storage.ts';

export function calcAccuracy(correct: number, attempted: number): number {
  if (attempted <= 0) return 0;
  return Math.round((correct / attempted) * 100);
}

export interface DirectionPerformance {
  direction: DirectionInfo;
  attempted: number;
  correct: number;
  accuracy: number;
  avgSec: number;
}

export function getDirectionPerformances(stats: ProgressStats): DirectionPerformance[] {
  return ALL_DIRECTIONS.map((direction) => {
    const entry = stats.byDirection[direction.key];
    const attempted = entry?.attempted ?? 0;
    const correct = entry?.correct ?? 0;
    const totalMs = entry?.totalMs ?? 0;
    return {
      direction,
      attempted,
      correct,
      accuracy: calcAccuracy(correct, attempted),
      avgSec: attempted > 0 ? Math.round(totalMs / attempted / 100) / 10 : 0,
    };
  });
}

export function getStrongestAndWeakest(stats: ProgressStats): {
  strongest: DirectionPerformance | null;
  weakest: DirectionPerformance | null;
} {
  const practiced = getDirectionPerformances(stats).filter((p) => p.attempted > 0);
  if (practiced.length === 0) return { strongest: null, weakest: null };

  const sorted = [...practiced].sort((a, b) => {
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return b.attempted - a.attempted;
  });

  const strongest = sorted[0].accuracy > 0 ? sorted[0] : null;
  const weakest = practiced.length > 1 ? sorted[sorted.length - 1] : null;
  return { strongest, weakest };
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning!';
  if (hour < 17) return 'Good afternoon!';
  return 'Good evening!';
}

export function getDirectionAccuracyMap(
  stats: ProgressStats,
): Partial<Record<DirectionKey, number>> {
  const map: Partial<Record<DirectionKey, number>> = {};
  for (const { key } of ALL_DIRECTIONS) {
    const entry = stats.byDirection[key];
    if (entry && entry.attempted > 0) {
      map[key] = calcAccuracy(entry.correct, entry.attempted);
    }
  }
  return map;
}
