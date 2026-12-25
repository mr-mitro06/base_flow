import type { Base } from './converter.ts';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export interface DifficultyInfo {
  key: Difficulty;
  label: string;
  description: string;
  digitHint: string;
}

export const DIFFICULTY_INFO: Record<Difficulty, DifficultyInfo> = {
  easy: {
    key: 'easy',
    label: 'Easy',
    description: 'Short, approachable numbers ideal for building rhythm.',
    digitHint: '2–4 digits (3–6 bits)',
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    description: 'Multi-digit values that test place-value fluency.',
    digitHint: '3–6 digits (5–8 bits)',
  },
  hard: {
    key: 'hard',
    label: 'Hard',
    description: 'Longer sequences requiring careful grouping and arithmetic.',
    digitHint: '4–10 digits (8–12 bits)',
  },
  expert: {
    key: 'expert',
    label: 'Expert',
    description: 'Large BigInt conversions with 10–16 digit binary and wide bases.',
    digitHint: '6–16 digits',
  },
};

export interface LengthRange {
  minDigits: number;
  maxDigits: number;
}

// Digit lengths calibrated per source base and difficulty so each pool is mathematically rich
// while matching real paper-and-pen solvability (Expert binary reaches 10-16 digits; wide bases stay exact via BigInt).
export const SOURCE_LENGTH_RANGES: Record<Difficulty, Record<Base, LengthRange>> = {
  easy: {
    2: { minDigits: 3, maxDigits: 6 },
    8: { minDigits: 2, maxDigits: 3 },
    10: { minDigits: 2, maxDigits: 3 },
    16: { minDigits: 2, maxDigits: 2 },
  },
  medium: {
    2: { minDigits: 5, maxDigits: 8 },
    8: { minDigits: 3, maxDigits: 4 },
    10: { minDigits: 3, maxDigits: 4 },
    16: { minDigits: 2, maxDigits: 3 },
  },
  hard: {
    2: { minDigits: 8, maxDigits: 12 },
    8: { minDigits: 4, maxDigits: 6 },
    10: { minDigits: 4, maxDigits: 6 },
    16: { minDigits: 3, maxDigits: 5 },
  },
  expert: {
    2: { minDigits: 10, maxDigits: 16 },
    8: { minDigits: 7, maxDigits: 10 },
    10: { minDigits: 6, maxDigits: 9 },
    16: { minDigits: 5, maxDigits: 8 },
  },
};

export function getValueBounds(
  from: Base,
  to: Base,
  difficulty: Difficulty,
): { min: bigint; max: bigint } {
  const { minDigits, maxDigits } = SOURCE_LENGTH_RANGES[difficulty][from];
  const baseBig = BigInt(from);
  const min = baseBig ** BigInt(minDigits - 1);
  let max = baseBig ** BigInt(maxDigits) - 1n;

  // Keep Easy Decimal→Binary approachable (10–255) and Medium Decimal→Binary compact (100–511)
  if (from === 10 && to === 2) {
    if (difficulty === 'easy') max = 255n;
    if (difficulty === 'medium') max = 511n;
  }

  return { min, max };
}

export function estimatePoolSize(from: Base, to: Base): bigint {
  let total = 0n;
  let globalMin = BigInt(Number.MAX_SAFE_INTEGER);
  let globalMax = 0n;
  for (const d of DIFFICULTIES) {
    const { min, max } = getValueBounds(from, to, d);
    if (min < globalMin) globalMin = min;
    if (max > globalMax) globalMax = max;
  }
  total = globalMax - globalMin + 1n;
  return total;
}
