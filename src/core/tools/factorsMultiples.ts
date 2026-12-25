import { createMulberry32, randomInt, RngFn } from '../prng';
import { gcd } from './fractionsDecimals';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function listAllFactors(n: number): number[] {
  const factors: number[] = [];
  for (let i = 1; i * i <= n; i += 1) {
    if (n % i === 0) {
      factors.push(i);
      if (i * i !== n) {
        factors.push(n / i);
      }
    }
  }
  return factors.sort((a, b) => a - b);
}

function primeFactorize(n: number): string {
  let rem = n;
  const parts: number[] = [];
  for (let p = 2; p * p <= rem; p += 1) {
    while (rem % p === 0) {
      parts.push(p);
      rem /= p;
    }
  }
  if (rem > 1) {
    parts.push(rem);
  }
  return parts.join(' × ');
}

function sampleFactorProblem(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const maxVal = level === 'L1' ? 36 : level === 'L2' ? 72 : 120;

  if (mode === 'M1') {
    const n = randomInt(rng, 12, maxVal);
    return {
      index,
      prompt: `列出 ${n} 的所有因數：`,
      answerText: listAllFactors(n).join(', '),
      visual: { kind: 'text' },
    };
  }

  if (mode === 'M2') {
    const g = randomInt(rng, 2, level === 'L1' ? 6 : 12);
    const a = g * randomInt(rng, 2, 7);
    const b = g * randomInt(rng, 2, 9);
    if (a === b) {
      return sampleFactorProblem(rng, mode, level, index);
    }
    return {
      index,
      prompt: `求 ${a} 與 ${b} 的最大公因數：`,
      answerText: String(gcd(a, b)),
      visual: { kind: 'text' },
    };
  }

  if (mode === 'M3') {
    const g = randomInt(rng, 2, level === 'L1' ? 5 : 10);
    const a = g * randomInt(rng, 2, 6);
    const b = g * randomInt(rng, 2, 7);
    if (a === b) {
      return sampleFactorProblem(rng, mode, level, index);
    }
    const lcm = (a * b) / gcd(a, b);
    return {
      index,
      prompt: `求 ${a} 與 ${b} 的最小公倍數：`,
      answerText: String(lcm),
      visual: { kind: 'text' },
    };
  }

  /* M4: Prime factorization */
  const composite = randomInt(rng, 12, maxVal);
  return {
    index,
    prompt: `將 ${composite} 質因數分解：`,
    answerText: primeFactorize(composite),
    visual: { kind: 'text' },
  };
}

function generateFactorProblems(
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
      const candidate = sampleFactorProblem(rng, mode, level, i);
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

export const FACTORS_MULTIPLES_SPEC: ToolSpec = {
  code: 'FM',
  id: 'factors-multiples',
  title: '因數與倍數',
  defaultSheetTitle: '國小數學因數與倍數練習卷',
  modes: [
    { value: 'M1', label: '找全部因數' },
    { value: 'M2', label: '最大公因數' },
    { value: 'M3', label: '最小公倍數' },
    { value: 'M4', label: '質因數分解' },
  ],
  levels: [
    { value: 'L1', label: '基礎（36以內）' },
    { value: 'L2', label: '標準（72以內）' },
    { value: 'L3', label: '進階（120以內）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L2',
  defaultCount: 16,
  preferredCols: 2,
  generate: generateFactorProblems,
};
