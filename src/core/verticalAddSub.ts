import { createMulberry32, randomInt, RngFn } from './prng';
import { CarryBorrowMode, DigitCount, VerticalAddSubConfig, VerticalProblem } from './types';

const MAX_ATTEMPTS_PER_PROBLEM = 250;

function getDigitRange(digits: DigitCount): [number, number] {
  if (digits === 1) {
    return [1, 9];
  }
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return [min, max];
}

export function computeAdditionMarks(a: number, b: number): number[] {
  const marks: number[] = [];
  let x = a;
  let y = b;
  let carry = 0;

  while (x > 0 || y > 0 || carry > 0) {
    const sum = (x % 10) + (y % 10) + carry;
    carry = sum >= 10 ? 1 : 0;
    marks.push(carry);
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return marks;
}

export function computeSubtractionMarks(a: number, b: number): number[] {
  const marks: number[] = [];
  let x = a;
  let y = b;
  let borrow = 0;

  while (x > 0 || y > 0) {
    const diff = (x % 10) - borrow - (y % 10);
    borrow = diff < 0 ? 1 : 0;
    marks.push(borrow ? -1 : 0);
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return marks;
}

function hasAnyMark(marks: number[]): boolean {
  return marks.some((mark) => mark !== 0);
}

function hasConsecutiveMarks(marks: number[]): boolean {
  for (let i = 0; i < marks.length - 1; i += 1) {
    if (marks[i] !== 0 && marks[i + 1] !== 0) {
      return true;
    }
  }
  return false;
}

function matchesCarryBorrowRule(
  marks: number[],
  mode: CarryBorrowMode,
  canChain: boolean,
): boolean {
  if (mode === 'any') {
    return true;
  }
  if (mode === 'none') {
    return !hasAnyMark(marks);
  }
  if (mode === 'required') {
    return hasAnyMark(marks);
  }
  return canChain ? hasConsecutiveMarks(marks) : hasAnyMark(marks);
}

function pickOperator(rng: RngFn, config: VerticalAddSubConfig): '+' | '-' {
  if (config.operation === 'add') {
    return '+';
  }
  if (config.operation === 'sub') {
    return '-';
  }
  return rng() < 0.5 ? '+' : '-';
}

function sampleOperands(
  rng: RngFn,
  config: VerticalAddSubConfig,
  operator: '+' | '-',
): [number, number] {
  const [minA, maxA] = getDigitRange(config.digitsA);
  const [minB, maxB] = getDigitRange(config.digitsB);
  let a = randomInt(rng, minA, maxA);
  let b = randomInt(rng, minB, maxB);

  if (operator === '-' && a < b) {
    const temp = a;
    a = b;
    b = temp;
  }
  return [a, b];
}

function buildProblem(
  index: number,
  a: number,
  b: number,
  operator: '+' | '-',
  columnMarks: number[],
): VerticalProblem {
  return {
    index,
    a,
    b,
    operator,
    answer: operator === '+' ? a + b : a - b,
    columnMarks,
  };
}

function generateSingleProblem(
  rng: RngFn,
  config: VerticalAddSubConfig,
  index: number,
  usedKeys: Set<string>,
): VerticalProblem {
  const canChain = Math.max(config.digitsA, config.digitsB) >= 2;
  let fallback: VerticalProblem | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_PROBLEM; attempt += 1) {
    const operator = pickOperator(rng, config);
    const [a, b] = sampleOperands(rng, config, operator);
    const marks = operator === '+' ? computeAdditionMarks(a, b) : computeSubtractionMarks(a, b);
    const matchesRule = matchesCarryBorrowRule(marks, config.carryBorrow, canChain);

    if (!matchesRule) {
      continue;
    }

    const problem = buildProblem(index, a, b, operator, marks);
    const key = `${operator}:${a}:${b}`;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      return problem;
    }
    fallback = problem;
  }

  if (fallback) {
    return fallback;
  }

  const operator = pickOperator(rng, config);
  const [a, b] = sampleOperands(rng, config, operator);
  const marks = operator === '+' ? computeAdditionMarks(a, b) : computeSubtractionMarks(a, b);
  return buildProblem(index, a, b, operator, marks);
}

export function generateVerticalProblems(config: VerticalAddSubConfig): VerticalProblem[] {
  const rng = createMulberry32(config.seed);
  const usedKeys = new Set<string>();
  const problems: VerticalProblem[] = [];

  for (let i = 1; i <= config.count; i += 1) {
    problems.push(generateSingleProblem(rng, config, i, usedKeys));
  }
  return problems;
}
