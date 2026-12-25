import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleMentalProblem(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  if (mode === 'M1') {
    const maxVal = level === 'L1' ? 10 : level === 'L2' ? 20 : 50;
    const isAdd = rng() < 0.5;
    let a = randomInt(rng, 1, maxVal);
    let b = randomInt(rng, 1, maxVal);
    if (!isAdd && a < b) {
      [a, b] = [b, a];
    }
    const ans = isAdd ? a + b : a - b;
    return {
      index,
      prompt: `${a} ${isAdd ? '+' : '-'} ${b} =`,
      answerText: String(ans),
      visual: { kind: 'text' },
    };
  }

  if (mode === 'M2') {
    const maxFactor = level === 'L1' ? 5 : level === 'L2' ? 9 : 12;
    const a = randomInt(rng, 2, maxFactor);
    const b = randomInt(rng, 2, 9);
    return {
      index,
      prompt: `${a} × ${b} =`,
      answerText: String(a * b),
      visual: { kind: 'text' },
    };
  }

  if (mode === 'M3') {
    const maxFactor = level === 'L1' ? 5 : level === 'L2' ? 9 : 12;
    const divisor = randomInt(rng, 2, maxFactor);
    const quotient = randomInt(rng, 2, 9);
    return {
      index,
      prompt: `${divisor * quotient} ÷ ${divisor} =`,
      answerText: String(quotient),
      visual: { kind: 'text' },
    };
  }

  /* M4: Multiples of 10 / 100 quick mental calculation */
  const scale = level === 'L1' ? 10 : level === 'L2' ? 100 : 1000;
  const a = randomInt(rng, 1, 9) * scale;
  const b = randomInt(rng, 1, 9) * (level === 'L3' ? 10 : scale);
  const isMul = rng() < 0.5;
  if (isMul) {
    const f1 = randomInt(rng, 2, 9) * (level === 'L1' ? 10 : 100);
    const f2 = randomInt(rng, 2, 9) * (level === 'L3' ? 10 : 1);
    return {
      index,
      prompt: `${f1} × ${f2} =`,
      answerText: String(f1 * f2),
      visual: { kind: 'text' },
    };
  }
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  const isAdd = rng() < 0.5;
  return {
    index,
    prompt: `${hi} ${isAdd ? '+' : '-'} ${lo} =`,
    answerText: String(isAdd ? hi + lo : hi - lo),
    visual: { kind: 'text' },
  };
}

function generateMentalProblems(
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
      const candidate = sampleMentalProblem(rng, mode, level, i);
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

export const MENTAL_MATH_SPEC: ToolSpec = {
  code: 'MM',
  id: 'mental-math',
  title: '口算與九九乘法',
  defaultSheetTitle: '國小數學口算與九九乘法練習卷',
  modes: [
    { value: 'M1', label: '加減口算' },
    { value: 'M2', label: '九九乘法' },
    { value: 'M3', label: '表內除法' },
    { value: 'M4', label: '整十整百速算' },
  ],
  levels: [
    { value: 'L1', label: '基礎（一年級～二年級）' },
    { value: 'L2', label: '標準（二年級～三年級）' },
    { value: 'L3', label: '進階（三年級～四年級）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L2',
  defaultCount: 32,
  preferredCols: 4,
  generate: generateMentalProblems,
};
