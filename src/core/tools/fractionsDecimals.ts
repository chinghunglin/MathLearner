import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function formatFractionAnswer(num: number, den: number): string {
  if (num === 0) {
    return '0';
  }
  const g = gcd(num, den);
  const sn = num / g;
  const sd = den / g;
  return sd === 1 ? String(sn) : `${sn}/${sd}`;
}

function sampleFractionProblem(rng: RngFn, sameDenom: boolean, level: string, index: number): GenericMathProblem {
  const maxDen = level === 'L1' ? 8 : level === 'L2' ? 12 : 16;
  const denA = randomInt(rng, 2, maxDen);
  const denB = sameDenom ? denA : randomInt(rng, 2, maxDen);
  let numA = randomInt(rng, 1, denA - 1);
  let numB = randomInt(rng, 1, denB - 1);
  const operator: '+' | '-' = rng() < 0.55 ? '+' : '-';

  if (operator === '-' && numA * denB < numB * denA) {
    const tmpN = numA;
    numA = numB;
    numB = tmpN;
    if (!sameDenom) {
      /* Swap values cleanly by keeping valid non-negative subtraction */
      const leftScaled = numA * denB;
      const rightScaled = numB * denA;
      if (leftScaled < rightScaled) {
        return sampleFractionProblem(rng, sameDenom, level, index);
      }
    }
  }

  const rawNum = operator === '+' ? numA * denB + numB * denA : numA * denB - numB * denA;
  const rawDen = denA * denB;
  const g = gcd(rawNum, rawDen);
  const ansNum = rawNum / g;
  const ansDen = rawDen / g;

  return {
    index,
    prompt: `${numA}/${denA} ${operator} ${numB}/${denB} =`,
    answerText: formatFractionAnswer(rawNum, rawDen),
    visual: { kind: 'fraction', numA, denA, numB, denB, operator, ansNum, ansDen },
  };
}

function sampleDecimalProblem(rng: RngFn, level: string, index: number): GenericMathProblem {
  const scale = level === 'L1' ? 10 : 100;
  const digits = level === 'L1' ? 1 : 2;
  const maxInt = level === 'L3' ? 999 : 250;
  let a = randomInt(rng, 10, maxInt);
  let b = randomInt(rng, 5, maxInt);
  const isAdd = rng() < 0.5;
  if (!isAdd && a < b) {
    [a, b] = [b, a];
  }
  const ansInt = isAdd ? a + b : a - b;
  const aStr = (a / scale).toFixed(digits);
  const bStr = (b / scale).toFixed(digits);
  const ansStr = (ansInt / scale).toFixed(digits);
  return {
    index,
    prompt: `${aStr} ${isAdd ? '+' : '-'} ${bStr} =`,
    answerText: ansStr,
    visual: { kind: 'text' },
  };
}

function generateFractionsDecimals(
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
          ? sampleFractionProblem(rng, true, level, i)
          : mode === 'M2'
            ? sampleFractionProblem(rng, false, level, i)
            : sampleDecimalProblem(rng, level, i);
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

export const FRACTIONS_DECIMALS_SPEC: ToolSpec = {
  code: 'FD',
  id: 'fractions-decimals',
  title: '分數與小數計算',
  defaultSheetTitle: '國小數學分數與小數計算練習卷',
  modes: [
    { value: 'M1', label: '同分母分數加減' },
    { value: 'M2', label: '異分母分數加減' },
    { value: 'M3', label: '小數加減計算' },
  ],
  levels: [
    { value: 'L1', label: '基礎（四年級）' },
    { value: 'L2', label: '標準（五年級）' },
    { value: 'L3', label: '進階（六年級）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 16,
  preferredCols: 2,
  generate: generateFractionsDecimals,
};
