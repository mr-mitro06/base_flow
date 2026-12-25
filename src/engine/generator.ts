import {
  ALL_DIRECTIONS,
  BASE_INFO,
  DIRECTION_BY_KEY,
  convertBase,
  formatFromBigInt,
  getDirectionKey,
  type Base,
  type DirectionKey,
} from './converter.ts';
import { DIFFICULTIES, getValueBounds, type Difficulty } from './difficulty.ts';

export interface Question {
  id: string;
  signature: string;
  from: Base;
  to: Base;
  direction: DirectionKey;
  difficulty: Difficulty;
  source: string;
  answer: string;
  prompt: string;
  isMistakeRetry?: boolean;
}

export interface DirectionStats {
  attempted: number;
  correct: number;
  totalMs: number;
}

export interface MistakeRecord {
  signature: string;
  from: Base;
  to: Base;
  direction: DirectionKey;
  difficulty: Difficulty;
  source: string;
  answer: string;
  lastUserAnswer: string;
  wrongCount: number;
  timestamp: number;
}

export interface GeneratorOptions {
  from?: Base | 'mixed';
  to?: Base | 'mixed';
  difficulty?: Difficulty | 'mixed';
  usedSignatures?: ReadonlySet<string>;
  directionStats?: Partial<Record<DirectionKey, DirectionStats>>;
  adaptive?: boolean;
  mistakes?: readonly MistakeRecord[];
}

function randomUnit(): number {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return arr[0] / 0x100000000;
  }
  return Math.random();
}

export function randomBigIntInRange(min: bigint, max: bigint): bigint {
  if (min > max) {
    throw new Error(`Invalid range: ${min} > ${max}`);
  }
  if (min === max) return min;
  const span = max - min + 1n;
  const bitLength = span.toString(2).length;
  const byteLength = Math.ceil(bitLength / 8);
  const mask = (1n << BigInt(bitLength)) - 1n;

  for (let i = 0; i < 64; i++) {
    let candidate = 0n;
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      const bytes = new Uint8Array(byteLength);
      globalThis.crypto.getRandomValues(bytes);
      for (const b of bytes) {
        candidate = (candidate << 8n) | BigInt(b);
      }
    } else {
      for (let j = 0; j < byteLength; j++) {
        candidate = (candidate << 8n) | BigInt(Math.floor(Math.random() * 256));
      }
    }
    candidate &= mask;
    if (candidate < span) {
      return min + candidate;
    }
  }
  return min + (BigInt(Math.floor(randomUnit() * 1_000_000)) % span);
}

export function getDirectionWeight(
  stats?: DirectionStats,
  adaptive = false,
): number {
  if (!adaptive) return 1;
  if (!stats || stats.attempted === 0) return 1.15;
  // Bayesian smoothing prevents a single lucky or unlucky answer from dominating frequency.
  const smoothedAccuracy = (stats.correct + 2) / (stats.attempted + 4);
  return Math.max(0.35, 1.85 - smoothedAccuracy * 1.5);
}

function pickWeightedDirection(
  candidates: readonly DirectionKey[],
  directionStats: Partial<Record<DirectionKey, DirectionStats>>,
  adaptive: boolean,
): DirectionKey {
  const weights = candidates.map((key) =>
    getDirectionWeight(directionStats[key], adaptive),
  );
  const total = weights.reduce((sum, w) => sum + w, 0);
  let threshold = randomUnit() * total;
  for (let i = 0; i < candidates.length; i++) {
    threshold -= weights[i];
    if (threshold <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

function getCandidateDirections(
  from: Base | 'mixed',
  to: Base | 'mixed',
): DirectionKey[] {
  const list = ALL_DIRECTIONS.filter((d) => {
    if (from !== 'mixed' && d.from !== from) return false;
    if (to !== 'mixed' && d.to !== to) return false;
    return true;
  }).map((d) => d.key);
  return list.length > 0 ? list : ALL_DIRECTIONS.map((d) => d.key);
}

export function makeSignature(from: Base, to: Base, source: string): string {
  return `${from}:${to}:${source.toUpperCase()}`;
}

function buildQuestionRecord(
  from: Base,
  to: Base,
  difficulty: Difficulty,
  source: string,
  isMistakeRetry = false,
): Question {
  const direction = getDirectionKey(from, to);
  const answer = convertBase(source, from, to);
  const targetName = BASE_INFO[to].label;
  return {
    id: `${Date.now().toString(36)}-${Math.floor(randomUnit() * 1e6).toString(36)}`,
    signature: makeSignature(from, to, source),
    from,
    to,
    direction,
    difficulty,
    source,
    answer,
    prompt: `Convert this number into ${targetName}.`,
    isMistakeRetry,
  };
}

function pickDifficulty(requested: Difficulty | 'mixed'): Difficulty {
  if (requested !== 'mixed') return requested;
  // Balanced mixed curve favoring Easy/Medium slightly for enjoyable flow while mixing Hard/Expert.
  const r = randomUnit();
  if (r < 0.32) return 'easy';
  if (r < 0.68) return 'medium';
  if (r < 0.9) return 'hard';
  return 'expert';
}

export function generateQuestion(options: GeneratorOptions = {}): Question {
  const {
    from = 'mixed',
    to = 'mixed',
    difficulty = 'mixed',
    usedSignatures = new Set<string>(),
    directionStats = {},
    adaptive = false,
    mistakes = [],
  } = options;

  const candidates = getCandidateDirections(from, to);

  // In adaptive mode, occasionally resurface a previous mistake matching current filters.
  if (adaptive && mistakes.length > 0 && randomUnit() < 0.22) {
    const eligible = mistakes.filter((m) => {
      if (!candidates.includes(m.direction)) return false;
      if (difficulty !== 'mixed' && m.difficulty !== difficulty) return false;
      return !usedSignatures.has(m.signature);
    });
    if (eligible.length > 0) {
      const chosen = eligible[Math.floor(randomUnit() * eligible.length)];
      return buildQuestionRecord(
        chosen.from,
        chosen.to,
        chosen.difficulty,
        chosen.source,
        true,
      );
    }
  }

  for (let attempt = 0; attempt < 180; attempt++) {
    const dirKey = pickWeightedDirection(candidates, directionStats, adaptive);
    const dir = DIRECTION_BY_KEY[dirKey];
    const diff = pickDifficulty(difficulty);
    const { min, max } = getValueBounds(dir.from, dir.to, diff);
    const value = randomBigIntInRange(min, max);
    const source = formatFromBigInt(value, dir.from);
    const sig = makeSignature(dir.from, dir.to, source);
    if (!usedSignatures.has(sig)) {
      return buildQuestionRecord(dir.from, dir.to, diff, source);
    }
  }

  // Fallback if a narrow custom pool (e.g., Easy Binary) has been exhausted in this session.
  const fallbackDir = DIRECTION_BY_KEY[candidates[Math.floor(randomUnit() * candidates.length)]];
  const fallbackDiff =
    difficulty === 'mixed'
      ? DIFFICULTIES[Math.floor(randomUnit() * DIFFICULTIES.length)]
      : difficulty;
  const { min, max } = getValueBounds(fallbackDir.from, fallbackDir.to, fallbackDiff);
  const source = formatFromBigInt(randomBigIntInRange(min, max), fallbackDir.from);
  return buildQuestionRecord(fallbackDir.from, fallbackDir.to, fallbackDiff, source);
}

export function generateQuestionFromPreset(
  from: Base,
  to: Base,
  difficulty: Difficulty,
  source: string,
  isMistakeRetry = false,
): Question {
  return buildQuestionRecord(from, to, difficulty, source.trim().toUpperCase(), isMistakeRetry);
}
