export type Base = 2 | 8 | 10 | 16;

export type BaseKey = 'binary' | 'octal' | 'decimal' | 'hex';

export type DirectionKey =
  | 'binary-to-decimal'
  | 'binary-to-octal'
  | 'binary-to-hex'
  | 'decimal-to-binary'
  | 'decimal-to-octal'
  | 'decimal-to-hex'
  | 'octal-to-binary'
  | 'octal-to-decimal'
  | 'octal-to-hex'
  | 'hex-to-binary'
  | 'hex-to-decimal'
  | 'hex-to-octal';

export interface BaseInfo {
  base: Base;
  key: BaseKey;
  label: string;
  shortLabel: string;
  digits: string;
  allowedPattern: RegExp;
  subscript: string;
  placeholder: string;
  groupSize?: number;
}

export const BASES: readonly Base[] = [2, 8, 10, 16];

export const BASE_INFO: Record<Base, BaseInfo> = {
  2: {
    base: 2,
    key: 'binary',
    label: 'Binary',
    shortLabel: 'BIN',
    digits: '0–1',
    allowedPattern: /^[01]+$/,
    subscript: '₂',
    placeholder: 'e.g. 101101',
    groupSize: 4,
  },
  8: {
    base: 8,
    key: 'octal',
    label: 'Octal',
    shortLabel: 'OCT',
    digits: '0–7',
    allowedPattern: /^[0-7]+$/,
    subscript: '₈',
    placeholder: 'e.g. 745',
    groupSize: 3,
  },
  10: {
    base: 10,
    key: 'decimal',
    label: 'Decimal',
    shortLabel: 'DEC',
    digits: '0–9',
    allowedPattern: /^[0-9]+$/,
    subscript: '₁₀',
    placeholder: 'e.g. 255',
  },
  16: {
    base: 16,
    key: 'hex',
    label: 'Hexadecimal',
    shortLabel: 'HEX',
    digits: '0–9, A–F',
    allowedPattern: /^[0-9A-F]+$/,
    subscript: '₁₆',
    placeholder: 'e.g. 2F',
    groupSize: 4,
  },
};

export interface DirectionInfo {
  key: DirectionKey;
  from: Base;
  to: Base;
  label: string;
}

export const ALL_DIRECTIONS: readonly DirectionInfo[] = BASES.flatMap((from) =>
  BASES.filter((to) => to !== from).map((to) => ({
    key: `${BASE_INFO[from].key}-to-${BASE_INFO[to].key}` as DirectionKey,
    from,
    to,
    label: `${BASE_INFO[from].label} → ${BASE_INFO[to].label}`,
  })),
);

export const DIRECTION_BY_KEY: Record<DirectionKey, DirectionInfo> =
  Object.fromEntries(ALL_DIRECTIONS.map((d) => [d.key, d])) as Record<
    DirectionKey,
    DirectionInfo
  >;

export function getDirectionKey(from: Base, to: Base): DirectionKey {
  if (from === to) {
    throw new Error(`Source and target bases must differ (got ${from}).`);
  }
  return `${BASE_INFO[from].key}-to-${BASE_INFO[to].key}` as DirectionKey;
}

export function stripLeadingZeros(value: string): string {
  const trimmed = value.replace(/^0+/, '');
  return trimmed.length === 0 ? '0' : trimmed;
}

export function isValidForBase(value: string, base: Base): boolean {
  if (!value) return false;
  return BASE_INFO[base].allowedPattern.test(value.toUpperCase());
}

export function parseToBigInt(raw: string, base: Base): bigint {
  const cleaned = raw.trim().toUpperCase();
  if (!isValidForBase(cleaned, base)) {
    throw new Error(`Invalid ${BASE_INFO[base].label} value: "${raw}"`);
  }
  const normalized = stripLeadingZeros(cleaned);
  if (base === 10) return BigInt(normalized);
  if (base === 2) return BigInt(`0b${normalized}`);
  if (base === 16) return BigInt(`0x${normalized}`);
  return BigInt(`0o${normalized}`);
}

export function formatFromBigInt(value: bigint, base: Base): string {
  if (value < 0n) {
    throw new Error('Negative values are not supported.');
  }
  return value.toString(base).toUpperCase();
}

export function convertBase(source: string, from: Base, to: Base): string {
  const value = parseToBigInt(source, from);
  return formatFromBigInt(value, to);
}

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

export function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function formatGroupedSource(value: string, base: Base): string {
  if (base === 2 && value.length > 4) {
    return value.replace(/\B(?=(\d{4})+(?!\d))/g, ' ');
  }
  return value;
}

function digitValue(ch: string): number {
  return parseInt(ch, 16);
}

function padBinaryGroups(binary: string, groupWidth: 3 | 4): string[] {
  const remainder = binary.length % groupWidth;
  const padded =
    remainder === 0 ? binary : binary.padStart(binary.length + (groupWidth - remainder), '0');
  const groups: string[] = [];
  for (let i = 0; i < padded.length; i += groupWidth) {
    groups.push(padded.slice(i, i + groupWidth));
  }
  return groups;
}

export interface ExplanationStep {
  title: string;
  detail: string;
  lines: string[];
  summary?: string;
}

export interface Explanation {
  method: string;
  sourceDisplay: string;
  answer: string;
  answerDisplay: string;
  steps: ExplanationStep[];
}

function buildPositionalStep(digits: string, from: Base): ExplanationStep {
  const len = digits.length;
  const baseBig = BigInt(from);
  let total = 0n;
  const lines: string[] = [];
  for (let i = 0; i < len; i++) {
    const ch = digits[i];
    const dVal = BigInt(digitValue(ch));
    const power = len - 1 - i;
    const weight = baseBig ** BigInt(power);
    const term = dVal * weight;
    total += term;
    const digitText = from === 16 && dVal >= 10n ? `${ch} (${dVal.toString()})` : ch;
    lines.push(`${digitText} × ${from}${toSuperscript(power)} = ${term.toString()}`);
  }
  return {
    title: 'Expand by place value',
    detail: `Multiply each ${BASE_INFO[from].label} digit by ${from} raised to its position (starting at 0 on the right), then sum the results.`,
    lines,
    summary: `Total = (${total.toString()})₁₀`,
  };
}

function buildDivisionStep(value: bigint, to: Base): ExplanationStep {
  const baseBig = BigInt(to);
  if (value === 0n) {
    return {
      title: `Repeated division by ${to}`,
      detail: 'Zero is 0 in every number system.',
      lines: [`0 ÷ ${to} = 0 remainder 0`],
      summary: `Answer = (0)${BASE_INFO[to].subscript}`,
    };
  }
  let current = value;
  const lines: string[] = [];
  const remainders: string[] = [];
  while (current > 0n) {
    const q = current / baseBig;
    const r = current % baseBig;
    const rDigit = formatFromBigInt(r, to);
    const rLabel = to === 16 && r >= 10n ? `${r.toString()} (${rDigit})` : rDigit;
    lines.push(`${current.toString()} ÷ ${to} = ${q.toString()}  R ${rLabel}`);
    remainders.unshift(rDigit);
    current = q;
  }
  return {
    title: `Divide repeatedly by ${to}`,
    detail: 'Keep dividing the quotient until it reaches 0. Read the remainders from bottom to top.',
    lines,
    summary: `Remainders ↑ = (${remainders.join('')})${BASE_INFO[to].subscript}`,
  };
}

function buildBinaryToPowerOfTwoStep(binary: string, to: 8 | 16): ExplanationStep {
  const width: 3 | 4 = to === 8 ? 3 : 4;
  const groups = padBinaryGroups(binary, width);
  const lines = groups.map((g) => {
    const d = parseInt(g, 2).toString(to).toUpperCase();
    return `${g}₂ → ${d}${BASE_INFO[to].subscript}`;
  });
  const result = stripLeadingZeros(groups.map((g) => parseInt(g, 2).toString(to).toUpperCase()).join(''));
  return {
    title: `Group into ${width}-bit chunks`,
    detail: `Split the binary digits from right to left into groups of ${width} (pad left with 0s if needed), then convert each group.`,
    lines,
    summary: `Combined = (${result})${BASE_INFO[to].subscript}`,
  };
}

function buildPowerOfTwoToBinaryStep(source: string, from: 8 | 16): ExplanationStep {
  const width = from === 8 ? 3 : 4;
  const chars = source.split('');
  const lines = chars.map((ch) => {
    const bits = digitValue(ch).toString(2).padStart(width, '0');
    return `${ch}${BASE_INFO[from].subscript} → ${bits}₂`;
  });
  const rawBin = chars.map((ch) => digitValue(ch).toString(2).padStart(width, '0')).join('');
  const result = stripLeadingZeros(rawBin);
  return {
    title: `Expand each digit into ${width} bits`,
    detail: `Replace every ${BASE_INFO[from].label} digit with its ${width}-bit binary equivalent, then drop leading zeros.`,
    lines,
    summary: `Binary = (${result})₂`,
  };
}

export function buildExplanation(rawSource: string, from: Base, to: Base): Explanation {
  const source = stripLeadingZeros(rawSource.trim().toUpperCase());
  const decimalValue = parseToBigInt(source, from);
  const answer = formatFromBigInt(decimalValue, to);
  const sourceDisplay = `(${source})${BASE_INFO[from].subscript}`;
  const answerDisplay = `(${answer})${BASE_INFO[to].subscript}`;

  if (to === 10) {
    return {
      method: 'Positional Expansion',
      sourceDisplay,
      answer,
      answerDisplay,
      steps: [buildPositionalStep(source, from)],
    };
  }

  if (from === 10) {
    return {
      method: `Repeated Division by ${to}`,
      sourceDisplay,
      answer,
      answerDisplay,
      steps: [buildDivisionStep(decimalValue, to)],
    };
  }

  if (from === 2 && (to === 8 || to === 16)) {
    return {
      method: `${to === 8 ? '3' : '4'}-Bit Binary Grouping`,
      sourceDisplay,
      answer,
      answerDisplay,
      steps: [buildBinaryToPowerOfTwoStep(source, to)],
    };
  }

  if ((from === 8 || from === 16) && to === 2) {
    return {
      method: `${from === 8 ? '3' : '4'}-Bit Binary Expansion`,
      sourceDisplay,
      answer,
      answerDisplay,
      steps: [buildPowerOfTwoToBinaryStep(source, from)],
    };
  }

  // Octal <-> Hexadecimal via Binary bridge
  const bridgeFrom = from as 8 | 16;
  const bridgeTo = to as 8 | 16;
  const binary = formatFromBigInt(decimalValue, 2);
  return {
    method: 'Binary Bridge Method',
    sourceDisplay,
    answer,
    answerDisplay,
    steps: [
      buildPowerOfTwoToBinaryStep(source, bridgeFrom),
      buildBinaryToPowerOfTwoStep(binary, bridgeTo),
    ],
  };
}

export function buildHint(rawSource: string, from: Base, to: Base, level: number): string {
  const source = stripLeadingZeros(rawSource.trim().toUpperCase());
  const decimal = parseToBigInt(source, from);
  const answer = formatFromBigInt(decimal, to);
  const fromName = BASE_INFO[from].label;
  const toName = BASE_INFO[to].label;

  if (level <= 1) {
    if (to === 10) {
      return `Multiply each ${fromName} digit by ${from}ⁿ from right to left starting at n = 0. The leftmost digit uses weight ${from}${toSuperscript(source.length - 1)}.`;
    }
    if (from === 10) {
      return `Divide ${source} repeatedly by ${to} and record each remainder. Read the remainders from bottom to top.`;
    }
    if (from === 2 && to === 8) {
      return 'Split the binary number into groups of 3 bits from the right, padding the left group with 0s if needed.';
    }
    if (from === 2 && to === 16) {
      return 'Split the binary number into groups of 4 bits from the right (8-4-2-1 weights). Remember 10–15 map to A–F.';
    }
    if (from === 8 && to === 2) {
      return 'Expand each octal digit into exactly 3 binary bits (4-2-1), then remove any leading zeros.';
    }
    if (from === 16 && to === 2) {
      return 'Expand each hex digit into 4 binary bits (8-4-2-1), then drop any leading zeros at the very front.';
    }
    return `Convert from ${fromName} to Binary first (${from === 8 ? '3' : '4'} bits per digit), then regroup into ${to === 8 ? '3' : '4'}-bit ${toName} digits.`;
  }

  return `The ${toName} answer has ${answer.length} digit${answer.length === 1 ? '' : 's'} and starts with "${answer[0]}".`;
}
