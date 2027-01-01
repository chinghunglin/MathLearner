import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function generateUnique(
  count: number,
  seed: number,
  sampler: (rng: RngFn, index: number) => GenericMathProblem,
): GenericMathProblem[] {
  const rng = createMulberry32(seed);
  const used = new Set<string>();
  const list: GenericMathProblem[] = [];

  for (let i = 1; i <= count; i += 1) {
    let chosen: GenericMathProblem | null = null;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
      const candidate = sampler(rng, i);
      const key = `${candidate.prompt}|${JSON.stringify(candidate.visual)}`;
      if (!used.has(key)) {
        used.add(key);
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

/* 1. Ten Frames (US / Singapore) */
function sampleTenFrame(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  if (mode === 'M1') {
    const maxVal = level === 'L1' ? 8 : 10;
    const a = randomInt(rng, 2, maxVal);
    const missing = 10 - a;
    return {
      index,
      prompt: `${a} + ? = 10`,
      answerText: String(missing),
      visual: { kind: 'ten-frames', a, b: 0, mode: 'count', answer: missing },
    };
  }
  if (mode === 'M2') {
    const a = randomInt(rng, level === 'L1' ? 5 : 6, 9);
    const minB = level === 'L1' ? 2 : 11 - a;
    const b = randomInt(rng, minB, Math.min(9, 20 - a));
    return {
      index,
      prompt: `${a} + ${b} =`,
      answerText: String(a + b),
      visual: { kind: 'ten-frames', a, b, mode: 'add', answer: a + b },
    };
  }
  const a = randomInt(rng, level === 'L1' ? 6 : 11, level === 'L1' ? 10 : 18);
  const b = randomInt(rng, 2, Math.min(9, a - 1));
  return {
    index,
    prompt: `${a} − ${b} =`,
    answerText: String(a - b),
    visual: { kind: 'ten-frames', a, b, mode: 'sub', answer: a - b },
  };
}

export const TEN_FRAMES_SPEC: ToolSpec = {
  code: 'TF',
  id: 'ten-frames',
  title: '十格陣（Ten Frames）',
  defaultSheetTitle: '國小數學十格陣練習卷',
  modes: [
    { value: 'M1', label: '湊十填空（10以內）' },
    { value: 'M2', label: '十格陣加法（20以內）' },
    { value: 'M3', label: '十格陣減法（劃點減）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（一年級上）' },
    { value: 'L2', label: '標準（一年級下）' },
    { value: 'L3', label: '進階（20以內進退位）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L2',
  defaultCount: 12,
  preferredCols: 2,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleTenFrame(rng, mode, level, idx)),
};

/* 2. Rechendreieck / Calculation Triangle (Germany) */
function sampleRechendreieck(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  const maxInner = level === 'L1' ? 9 : level === 'L2' ? 20 : 45;
  const a = randomInt(rng, 1, maxInner);
  const b = randomInt(rng, 1, maxInner);
  const c = randomInt(rng, 1, maxInner);
  const inner: [number, number, number] = [a, b, c];
  /* Edges: left = a+b, right = a+c, bottom = b+c */
  const edges: [number, number, number] = [a + b, a + c, b + c];

  if (mode === 'M1') {
    return {
      index,
      prompt: `內(${a},${b},${c}) 求三邊`,
      answerText: `左${edges[0]} 右${edges[1]} 底${edges[2]}`,
      visual: {
        kind: 'rechendreieck',
        inner,
        edges,
        hideInner: [false, false, false],
        hideEdges: [true, true, true],
      },
    };
  }
  if (mode === 'M2') {
    return {
      index,
      prompt: `混合推算三角形`,
      answerText: `內(${a},${b},${c}) 邊(${edges.join(',')})`,
      visual: {
        kind: 'rechendreieck',
        inner,
        edges,
        hideInner: [false, true, true],
        hideEdges: [false, false, true],
      },
    };
  }
  return {
    index,
    prompt: `外邊(${edges.join(',')}) 反推內部`,
    answerText: `上${a} 左${b} 右${c}`,
    visual: {
      kind: 'rechendreieck',
      inner,
      edges,
      hideInner: [true, true, true],
      hideEdges: [false, false, false],
    },
  };
}

export const RECHENDREIECK_SPEC: ToolSpec = {
  code: 'RD',
  id: 'rechendreieck',
  title: '計算三角形（Rechendreieck）',
  defaultSheetTitle: '國小數學德國計算三角形練習卷',
  modes: [
    { value: 'M1', label: '標準外邊求和' },
    { value: 'M2', label: '混合挖空逆推' },
    { value: 'M3', label: '純外邊反推內部（進階）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（1～9）' },
    { value: 'L2', label: '標準（1～20）' },
    { value: 'L3', label: '進階（1～45）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 12,
  preferredCols: 3,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleRechendreieck(rng, mode, level, idx)),
};

/* 3. Lattice Multiplication (Italy / Arabic) */
function sampleLatticeMul(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const minA = mode === 'M3' ? 112 : level === 'L1' ? 12 : 21;
  const maxA = mode === 'M3' ? 989 : level === 'L1' ? 49 : 98;
  const minB = mode === 'M1' ? 2 : level === 'L1' ? 12 : 21;
  const maxB = mode === 'M1' ? 9 : level === 'L1' ? 49 : 98;
  const a = randomInt(rng, minA, maxA);
  const b = randomInt(rng, minB, maxB);
  const answer = a * b;
  return {
    index,
    prompt: `${a} × ${b} =`,
    answerText: String(answer),
    visual: { kind: 'lattice-mul', a, b, answer },
  };
}

export const LATTICE_MUL_SPEC: ToolSpec = {
  code: 'LM',
  id: 'lattice-mul',
  title: '格子乘法（Lattice）',
  defaultSheetTitle: '國小數學格子乘法練習卷',
  modes: [
    { value: 'M1', label: '二位 × 一位格子乘法' },
    { value: 'M2', label: '二位 × 二位格子乘法' },
    { value: 'M3', label: '三位 × 二位格子乘法' },
  ],
  levels: [
    { value: 'L1', label: '基礎（較小數字）' },
    { value: 'L2', label: '標準（全範圍）' },
    { value: 'L3', label: '進階（高進位練習）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L1',
  defaultCount: 9,
  preferredCols: 3,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleLatticeMul(rng, mode, level, idx)),
};

/* 4. Balance Scale Equations (Finland / Nordic) */
function sampleBalanceScale(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  const maxVal = level === 'L1' ? 12 : level === 'L2' ? 25 : 45;
  const boxValue = randomInt(rng, 2, maxVal);

  if (mode === 'M1') {
    const leftExtra = randomInt(rng, 2, maxVal);
    const rightTotal = boxValue + leftExtra;
    return {
      index,
      prompt: '□ =',
      answerText: String(boxValue),
      visual: { kind: 'balance-scale', boxCount: 1, leftExtra, rightTotal, boxValue },
    };
  }
  if (mode === 'M2') {
    const boxCount = randomInt(rng, 2, level === 'L1' ? 3 : 4);
    const rightTotal = boxCount * boxValue;
    return {
      index,
      prompt: '□ =',
      answerText: String(boxValue),
      visual: { kind: 'balance-scale', boxCount, leftExtra: 0, rightTotal, boxValue },
    };
  }
  const boxCount = randomInt(rng, 2, level === 'L1' ? 3 : 4);
  const leftExtra = randomInt(rng, 2, Math.min(20, maxVal));
  const rightTotal = boxCount * boxValue + leftExtra;
  return {
    index,
    prompt: '□ =',
    answerText: String(boxValue),
    visual: { kind: 'balance-scale', boxCount, leftExtra, rightTotal, boxValue },
  };
}

export const BALANCE_SCALE_SPEC: ToolSpec = {
  code: 'BS',
  id: 'balance-scale',
  title: '算式天平（Balance Scale）',
  defaultSheetTitle: '國小數學算式天平練習卷',
  modes: [
    { value: 'M1', label: '基礎平衡（□ + 數）' },
    { value: 'M2', label: '倍數平衡（多個 □）' },
    { value: 'M3', label: '綜合平衡（多個 □ + 數）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（二年級～三年級）' },
    { value: 'L2', label: '標準（四年級）' },
    { value: 'L3', label: '進階（五年級～六年級）' },
  ],
  defaultMode: 'M3',
  defaultLevel: 'L1',
  defaultCount: 10,
  preferredCols: 2,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleBalanceScale(rng, mode, level, idx)),
};
