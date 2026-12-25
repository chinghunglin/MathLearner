import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleMultiplication(rng: RngFn, level: string, index: number): GenericMathProblem {
  const ranges: Record<string, [number, number, number, number]> = {
    L1: [11, 99, 2, 9],
    L2: [101, 999, 2, 9],
    L3: [12, 99, 12, 99],
  };
  const [minA, maxA, minB, maxB] = ranges[level] ?? ranges.L1;
  const a = randomInt(rng, minA, maxA);
  const b = randomInt(rng, minB, maxB);
  const answer = a * b;
  return {
    index,
    prompt: `${a} × ${b} =`,
    answerText: String(answer),
    visual: { kind: 'vertical-mul', a, b, answer },
  };
}

function sampleDivision(rng: RngFn, level: string, allowRemainder: boolean, index: number): GenericMathProblem {
  const ranges: Record<string, [number, number, number, number]> = {
    L1: [2, 9, 4, 25],
    L2: [2, 9, 12, 110],
    L3: [11, 29, 12, 65],
  };
  const [minDiv, maxDiv, minQ, maxQ] = ranges[level] ?? ranges.L1;
  const divisor = randomInt(rng, minDiv, maxDiv);
  const quotient = randomInt(rng, minQ, maxQ);
  const remainder = allowRemainder ? randomInt(rng, 1, divisor - 1) : 0;
  const dividend = divisor * quotient + remainder;
  const answerText = remainder > 0 ? `${quotient} ... ${remainder}` : String(quotient);
  return {
    index,
    prompt: `${dividend} ÷ ${divisor} =`,
    answerText,
    visual: { kind: 'vertical-div', dividend, divisor, quotient, remainder },
  };
}

function generateMulDivProblems(
  mode: string,
  level: string,
  count: number,
  seed: number,
): GenericMathProblem[] {
  const rng = createMulberry32(seed);
  const used = new Set<string>();
  const list: GenericMathProblem[] = [];

  for (let i = 1; i <= count; i += 1) {
    let chosen: GenericMathProblem | null = null;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
      const candidate =
        mode === 'M1'
          ? sampleMultiplication(rng, level, i)
          : mode === 'M2'
            ? sampleDivision(rng, level, false, i)
            : mode === 'M3'
              ? sampleDivision(rng, level, true, i)
              : rng() < 0.5
                ? sampleMultiplication(rng, level, i)
                : sampleDivision(rng, level, rng() < 0.5, i);
      if (!used.has(candidate.prompt)) {
        used.add(candidate.prompt);
        chosen = candidate;
        break;
      }
      chosen = candidate;
    }
    if (chosen) {
      list.push(chosen);
    }
  }
  return list;
}

export const VERTICAL_MUL_DIV_SPEC: ToolSpec = {
  code: 'VM',
  id: 'vertical-mul-div',
  title: '直式乘除練習',
  defaultSheetTitle: '國小數學直式乘除練習卷',
  modes: [
    { value: 'M1', label: '直式乘法' },
    { value: 'M2', label: '直式除法（整除）' },
    { value: 'M3', label: '直式除法（有餘數）' },
    { value: 'M4', label: '乘除混合' },
  ],
  levels: [
    { value: 'L1', label: '基礎（二位×/÷一位）' },
    { value: 'L2', label: '進階（三位×/÷一位）' },
    { value: 'L3', label: '挑戰（二位×/÷二位）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 16,
  preferredCols: 4,
  generate: generateMulDivProblems,
};
