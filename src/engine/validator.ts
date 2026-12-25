import { BASE_INFO, isValidForBase, stripLeadingZeros, type Base } from './converter.ts';

export type ValidationStatus = 'empty' | 'invalid' | 'correct' | 'incorrect';

export interface ValidationResult {
  status: ValidationStatus;
  normalized: string;
  message: string;
}

export function normalizeAnswer(raw: string, base: Base): string {
  const trimmed = raw.trim();
  // Allow grouping spaces (e.g. "1011 0101") for binary, octal, and hex answers.
  const compact = base === 10 ? trimmed : trimmed.replace(/\s+/g, '');
  if (!compact) return '';
  return compact.toUpperCase();
}

export function validateAnswer(
  raw: string,
  expectedAnswer: string,
  targetBase: Base,
): ValidationResult {
  const compact = normalizeAnswer(raw, targetBase);
  if (!compact) {
    return {
      status: 'empty',
      normalized: '',
      message: 'Please enter your answer before checking.',
    };
  }

  if (!isValidForBase(compact, targetBase)) {
    const info = BASE_INFO[targetBase];
    return {
      status: 'invalid',
      normalized: compact,
      message: `${info.label} answers can only contain digits ${info.digits}.`,
    };
  }

  const normalized = stripLeadingZeros(compact);
  const expected = stripLeadingZeros(expectedAnswer.trim().toUpperCase());

  if (normalized === expected) {
    return {
      status: 'correct',
      normalized,
      message: 'Correct! Well done.',
    };
  }

  return {
    status: 'incorrect',
    normalized,
    message: 'Not quite! Try again.',
  };
}
