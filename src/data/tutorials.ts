import {
  buildExplanation,
  type Base,
  type DirectionKey,
  type Explanation,
} from '../engine/converter.ts';

export interface NumberSystemGuide {
  id: string;
  baseLabel: string;
  title: string;
  digits: string;
  summary: string;
  placeValues: string;
  usedFor: string;
}

export const NUMBER_SYSTEM_BASICS: readonly NumberSystemGuide[] = [
  {
    id: 'overview',
    baseLabel: 'Concept',
    title: 'What is a number system?',
    digits: 'Base b uses digits 0 to b − 1',
    summary:
      'Every positional number system represents values by combining digits with powers of its base (radix). Moving one place left multiplies a digit’s weight by the base.',
    placeValues: '… b³  b²  b¹  b⁰',
    usedFor: 'Everyday counting, digital electronics, memory addresses, and compact code notation.',
  },
  {
    id: 'decimal',
    baseLabel: 'Base 10',
    title: 'Decimal',
    digits: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9',
    summary:
      'The standard system used in daily math. Each column increases by a factor of 10 from right to left.',
    placeValues: '1000  100  10  1',
    usedFor: 'Human arithmetic, currency, measurements, and general communication.',
  },
  {
    id: 'binary',
    baseLabel: 'Base 2',
    title: 'Binary',
    digits: '0, 1',
    summary:
      'The native language of digital hardware. Every bit is either off (0) or on (1), with weights doubling each column.',
    placeValues: '128  64  32  16  8  4  2  1',
    usedFor: 'Processors, logic circuits, network masks, and all computer storage.',
  },
  {
    id: 'octal',
    baseLabel: 'Base 8',
    title: 'Octal',
    digits: '0, 1, 2, 3, 4, 5, 6, 7',
    summary:
      'A compact shorthand for binary because 8 = 2³. One octal digit maps cleanly to exactly three binary bits.',
    placeValues: '512  64  8  1',
    usedFor: 'Unix file permissions (e.g. 755) and compact 3-bit hardware registers.',
  },
  {
    id: 'hex',
    baseLabel: 'Base 16',
    title: 'Hexadecimal',
    digits: '0–9, A (10), B (11), C (12), D (13), E (14), F (15)',
    summary:
      'The most common shorthand for binary because 16 = 2⁴. Every hex digit represents exactly four binary bits (one nibble).',
    placeValues: '4096  256  16  1',
    usedFor: 'CSS colors (#87977A), memory addresses, MAC addresses, and byte debugging.',
  },
];

export interface ConversionTutorial {
  key: DirectionKey;
  from: Base;
  to: Base;
  title: string;
  summary: string;
  methodSteps: string[];
  exampleSource: string;
  example: Explanation;
}

interface RawTutorial {
  key: DirectionKey;
  from: Base;
  to: Base;
  title: string;
  summary: string;
  methodSteps: string[];
  exampleSource: string;
}

const RAW_TUTORIALS: readonly RawTutorial[] = [
  {
    key: 'decimal-to-binary',
    from: 10,
    to: 2,
    title: 'Decimal to Binary',
    summary: 'Break a base-10 integer into powers of 2 by repeatedly dividing by 2.',
    methodSteps: [
      'Divide the decimal number by 2 and note the quotient and remainder (0 or 1).',
      'Repeat with the new quotient until the quotient becomes 0.',
      'Read all remainders from bottom to top.',
    ],
    exampleSource: '45',
  },
  {
    key: 'binary-to-decimal',
    from: 2,
    to: 10,
    title: 'Binary to Decimal',
    summary: 'Add up the power-of-2 place values wherever there is a 1 bit.',
    methodSteps: [
      'Label each bit with its power of 2 starting at 2⁰ = 1 on the far right.',
      'Multiply each bit by its weight (2ⁿ).',
      'Sum all products to get the decimal total.',
    ],
    exampleSource: '101101',
  },
  {
    key: 'decimal-to-octal',
    from: 10,
    to: 8,
    title: 'Decimal to Octal',
    summary: 'Convert base-10 numbers into base-8 using repeated division by 8.',
    methodSteps: [
      'Divide the decimal number by 8 and write down the remainder (0–7).',
      'Continue dividing the quotient by 8 until it reaches 0.',
      'Read the remainders from bottom to top.',
    ],
    exampleSource: '125',
  },
  {
    key: 'octal-to-decimal',
    from: 8,
    to: 10,
    title: 'Octal to Decimal',
    summary: 'Expand each octal digit using descending powers of 8.',
    methodSteps: [
      'Assign weights 8⁰, 8¹, 8²… starting from the rightmost digit.',
      'Multiply each octal digit by its power of 8.',
      'Add the terms together.',
    ],
    exampleSource: '527',
  },
  {
    key: 'decimal-to-hex',
    from: 10,
    to: 16,
    title: 'Decimal to Hexadecimal',
    summary: 'Repeatedly divide by 16 and map remainders 10–15 to letters A–F.',
    methodSteps: [
      'Divide the number by 16 and note the remainder (0–15).',
      'Convert remainders 10–15 to A, B, C, D, E, or F.',
      'Repeat until quotient is 0, then read remainders bottom to top.',
    ],
    exampleSource: '255',
  },
  {
    key: 'hex-to-decimal',
    from: 16,
    to: 10,
    title: 'Hexadecimal to Decimal',
    summary: 'Multiply each hex digit (A=10 … F=15) by its corresponding power of 16.',
    methodSteps: [
      'Replace letters A–F with their numeric values 10–15.',
      'Multiply each digit by 16ⁿ from right (n=0) to left.',
      'Sum all products for the decimal value.',
    ],
    exampleSource: '2F',
  },
  {
    key: 'binary-to-octal',
    from: 2,
    to: 8,
    title: 'Binary to Octal',
    summary: 'Because 8 = 2³, binary bits group directly into 3-bit octal digits.',
    methodSteps: [
      'Split the binary digits into groups of 3 from right to left.',
      'Pad the leftmost group with leading 0s if it has fewer than 3 bits.',
      'Convert each 3-bit group (4-2-1 weights) into one octal digit.',
    ],
    exampleSource: '110101',
  },
  {
    key: 'octal-to-binary',
    from: 8,
    to: 2,
    title: 'Octal to Binary',
    summary: 'Expand each octal digit directly into its exact 3-bit binary pattern.',
    methodSteps: [
      'Convert each octal digit individually into a 3-bit binary string.',
      'Join the 3-bit chunks in the same order.',
      'Remove any unnecessary leading zeros at the very front.',
    ],
    exampleSource: '745',
  },
  {
    key: 'binary-to-hex',
    from: 2,
    to: 16,
    title: 'Binary to Hexadecimal',
    summary: 'Group binary bits into nibbles of 4 bits since 16 = 2⁴.',
    methodSteps: [
      'Group the binary string into 4-bit chunks starting from the right.',
      'Pad the leftmost chunk with leading 0s if needed.',
      'Convert each 4-bit chunk (8-4-2-1) into 0–9 or A–F.',
    ],
    exampleSource: '10101111',
  },
  {
    key: 'hex-to-binary',
    from: 16,
    to: 2,
    title: 'Hexadecimal to Binary',
    summary: 'Replace every hex digit with its 4-bit binary nibble.',
    methodSteps: [
      'Map each hex digit (0–9, A–F) to a 4-bit binary value.',
      'Keep leading zeros inside each 4-bit chunk so alignment stays intact.',
      'Concatenate the chunks, then trim leading zeros from the final result.',
    ],
    exampleSource: 'AF',
  },
  {
    key: 'octal-to-hex',
    from: 8,
    to: 16,
    title: 'Octal to Hexadecimal',
    summary: 'Use binary as a clean bridge instead of converting through large decimals.',
    methodSteps: [
      'Expand every octal digit into 3 binary bits.',
      'Regroup the full binary string into 4-bit chunks from the right.',
      'Convert each 4-bit chunk into a hexadecimal digit (0–9, A–F).',
    ],
    exampleSource: '735',
  },
  {
    key: 'hex-to-octal',
    from: 16,
    to: 8,
    title: 'Hexadecimal to Octal',
    summary: 'Bridge through binary by expanding to 4-bit groups and regrouping into 3.',
    methodSteps: [
      'Expand every hex digit into 4 binary bits.',
      'Regroup the resulting binary string into 3-bit chunks from the right.',
      'Convert each 3-bit chunk into its octal digit (0–7).',
    ],
    exampleSource: 'B7',
  },
];

// Worked examples are computed dynamically from the conversion engine so they can never drift.
export const CONVERSION_TUTORIALS: readonly ConversionTutorial[] = RAW_TUTORIALS.map(
  (item) => ({
    ...item,
    example: buildExplanation(item.exampleSource, item.from, item.to),
  }),
);
