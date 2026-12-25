import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_DIRECTIONS,
  buildExplanation,
  buildHint,
  convertBase,
  parseToBigInt,
  type Base,
} from '../src/engine/converter.ts';
import { estimatePoolSize, getValueBounds } from '../src/engine/difficulty.ts';
import {
  generateQuestion,
  getDirectionWeight,
  type DirectionStats,
} from '../src/engine/generator.ts';
import { validateAnswer } from '../src/engine/validator.ts';

test('all 12 conversion directions match known mathematical cases', () => {
  const cases: Array<[Base, Base, string, string]> = [
    [2, 10, '101101', '45'],
    [2, 8, '110101', '65'],
    [2, 16, '10101111', 'AF'],
    [10, 2, '45', '101101'],
    [10, 8, '125', '175'],
    [10, 16, '255', 'FF'],
    [8, 2, '745', '111100101'],
    [8, 10, '527', '343'],
    [8, 16, '735', '1DD'],
    [16, 2, 'AF', '10101111'],
    [16, 10, '2F', '47'],
    [16, 8, 'B7', '267'],
  ];

  assert.equal(cases.length, 12);
  for (const [from, to, src, expected] of cases) {
    assert.equal(convertBase(src, from, to), expected, `${src} (${from}→${to})`);
  }
});

test('zero and leading zeros convert cleanly across all 12 directions', () => {
  for (const { from, to } of ALL_DIRECTIONS) {
    assert.equal(convertBase('0', from, to), '0');
    assert.equal(convertBase('0000', from, to), '0');
  }
  assert.equal(convertBase('000101', 2, 10), '5');
  assert.equal(convertBase('00af', 16, 10), '175');
  assert.equal(convertBase('0077', 8, 10), '63');
});

test('BigInt preserves precision beyond Number.MAX_SAFE_INTEGER (64-bit+)', () => {
  const hex = 'FFFFFFFFFFFFFFFF'; // 2^64 - 1
  const dec = '18446744073709551615';
  const bin = '1'.repeat(64);
  const oct = '1777777777777777777777';

  assert.equal(convertBase(hex, 16, 10), dec);
  assert.equal(convertBase(dec, 10, 16), hex);
  assert.equal(convertBase(hex, 16, 2), bin);
  assert.equal(convertBase(bin, 2, 16), hex);
  assert.equal(convertBase(dec, 10, 8), oct);
  assert.equal(convertBase(oct, 8, 16), hex);
  assert.throws(() => parseToBigInt('0x0', 10));
});

test('validator handles case, leading zeros, grouping spaces, empty, and invalid digits', () => {
  assert.equal(validateAnswer('', 'AF', 16).status, 'empty');
  assert.equal(validateAnswer('   ', '45', 10).status, 'empty');
  assert.equal(validateAnswer('102', '101', 2).status, 'invalid');
  assert.equal(validateAnswer('89', '74', 8).status, 'invalid');
  assert.equal(validateAnswer('2G', '2F', 16).status, 'invalid');
  assert.equal(validateAnswer('12a', '12', 10).status, 'invalid');
  assert.equal(validateAnswer('00af', 'AF', 16).status, 'correct');
  assert.equal(validateAnswer('1010 1111', '10101111', 2).status, 'correct');
  assert.equal(validateAnswer('00045', '45', 10).status, 'correct');
  assert.equal(validateAnswer('44', '45', 10).status, 'incorrect');
  assert.equal(validateAnswer('1 0', '10', 10).status, 'invalid');
});

test('every direction supports well over 100 unique variations', () => {
  for (const { from, to, key } of ALL_DIRECTIONS) {
    assert.ok(
      estimatePoolSize(from, to) >= 1000n,
      `Pool size for ${key} should exceed 1000`,
    );
    const hard = getValueBounds(from, to, 'hard');
    const expert = getValueBounds(from, to, 'expert');
    assert.ok(expert.max > hard.max, `Expert bounds should exceed hard for ${key}`);
  }
});

test('generator produces unique questions without repeating within a session', () => {
  const used = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const q = generateQuestion({
      from: 'mixed',
      to: 'mixed',
      difficulty: 'mixed',
      usedSignatures: used,
    });
    assert.ok(!used.has(q.signature), `Duplicate question generated: ${q.signature}`);
    assert.equal(convertBase(q.source, q.from, q.to), q.answer);
    used.add(q.signature);
  }
});

test('explanation engine and hints produce consistent results for all 12 directions', () => {
  for (const { from, to } of ALL_DIRECTIONS) {
    const q = generateQuestion({ from, to, difficulty: 'medium' });
    const explanation = buildExplanation(q.source, q.from, q.to);
    assert.equal(explanation.answer, q.answer);
    assert.ok(explanation.steps.length >= 1);
    assert.ok(explanation.steps.every((s) => s.lines.length >= 1));

    const hint1 = buildHint(q.source, q.from, q.to, 1);
    const hint2 = buildHint(q.source, q.from, q.to, 2);
    assert.ok(hint1.length > 10);
    assert.ok(hint2.includes(q.answer[0]));
  }
});

test('adaptive weighting favors weaker directions', () => {
  const weak: DirectionStats = { attempted: 20, correct: 6, totalMs: 100000 };
  const strong: DirectionStats = { attempted: 20, correct: 19, totalMs: 50000 };
  assert.ok(getDirectionWeight(weak, true) > getDirectionWeight(strong, true));
  assert.equal(getDirectionWeight(weak, false), getDirectionWeight(strong, false));
});
