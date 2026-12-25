import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleFourOpProblem(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const maxBase = level === 'L1' ? 20 : level === 'L2' ? 50 : 99;
  const maxFactor = level === 'L1' ? 6 : level === 'L2' ? 9 : 12;

  if (mode === 'M1') {
    /* Multiply/divide before add/subtract */
    const b = randomInt(rng, 2, maxFactor);
    const c = randomInt(rng, 2, maxFactor);
    const prod = b * c;
    const isAdd = rng() < 0.5;
    const a = isAdd ? randomInt(rng, 5, maxBase) : prod + randomInt(rng, 5, maxBase);
    const answer = isAdd ? a + prod : a - prod;
    return {
      index,
      prompt: `${a} ${isAdd ? '+' : '-'} ${b} × ${c} =`,
      answerText: String(answer),
      detailText: `先算 ${b} × ${c} = ${prod}`,
      visual: { kind: 'text' },
    };
  }

  if (mode === 'M2') {
    /* Parentheses first */
    const a = randomInt(rng, 3, maxBase);
    const b = randomInt(rng, 2, Math.min(25, maxBase));
    const c = randomInt(rng, 2, maxFactor);
    const isAddInside = rng() < 0.5;
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    const inner = isAddInside ? hi + lo : hi - lo;
    const answer = inner * c;
    return {
      index,
      prompt: `(${hi} ${isAddInside ? '+' : '-'} ${lo}) × ${c} =`,
      answerText: String(answer),
      detailText: `括號內 = ${inner}`,
      visual: { kind: 'text' },
    };
  }

  /* M3: Division combined with add/sub and parentheses */
  const divisor = randomInt(rng, 2, maxFactor);
  const quotient = randomInt(rng, 2, maxFactor);
  const dividend = divisor * quotient;
  const extra = randomInt(rng, 4, maxBase);
  const useParens = rng() < 0.5;
  if (useParens && dividend > 4) {
    const partA = randomInt(rng, 2, dividend - 2);
    const partB = dividend - partA;
    return {
      index,
      prompt: `(${partA} + ${partB}) ÷ ${divisor} =`,
      answerText: String(quotient),
      detailText: `括號內 = ${dividend}`,
      visual: { kind: 'text' },
    };
  }
  const isAdd = rng() < 0.5;
  const left = isAdd ? extra : quotient + extra;
  const answer = isAdd ? left + quotient : left - quotient;
  return {
    index,
    prompt: `${left} ${isAdd ? '+' : '-'} ${dividend} ÷ ${divisor} =`,
    answerText: String(answer),
    detailText: `先算 ${dividend} ÷ ${divisor} = ${quotient}`,
    visual: { kind: 'text' },
  };
}

function generateFourOpProblems(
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
      const candidate = sampleFourOpProblem(rng, mode, level, i);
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

export const FOUR_OPERATIONS_SPEC: ToolSpec = {
  code: 'FO',
  id: 'four-operations',
  title: '四則混合運算',
  defaultSheetTitle: '國小數學四則混合運算練習卷',
  modes: [
    { value: 'M1', label: '先乘後加減' },
    { value: 'M2', label: '含括號優先運算' },
    { value: 'M3', label: '除法混合四則' },
  ],
  levels: [
    { value: 'L1', label: '基礎（小數字）' },
    { value: 'L2', label: '標準（中年級）' },
    { value: 'L3', label: '進階（高年級）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L2',
  defaultCount: 20,
  preferredCols: 2,
  generate: generateFourOpProblems,
};
