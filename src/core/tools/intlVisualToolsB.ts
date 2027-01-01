import { createMulberry32, randomInt, RngFn } from '../prng';
import { gcd } from './fractionsDecimals';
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

/* 5. Fraction Wall (UK / US) */
const EQUIV_PAIRS: [number, number, number][] = [
  [1, 2, 4],
  [1, 2, 6],
  [1, 2, 8],
  [1, 3, 6],
  [2, 3, 6],
  [1, 3, 9],
  [1, 4, 8],
  [3, 4, 8],
  [1, 4, 12],
  [2, 5, 10],
  [3, 5, 10],
];

function sampleFractionWall(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  if (mode === 'M1') {
    const pool = level === 'L1' ? EQUIV_PAIRS.slice(0, 6) : EQUIV_PAIRS;
    const [numA, denA, denB] = pool[randomInt(rng, 0, pool.length - 1)];
    const numB = (numA * denB) / denA;
    return {
      index,
      prompt: `${numA}/${denA} = ?/${denB}，? =`,
      answerText: String(numB),
      visual: {
        kind: 'fraction-wall',
        numA,
        denA,
        numB,
        denB,
        ask: 'equiv',
        answerText: String(numB),
      },
    };
  }
  const dens = level === 'L1' ? [2, 3, 4, 6] : [2, 3, 4, 5, 6, 8, 10];
  const denA = dens[randomInt(rng, 0, dens.length - 1)];
  const denB = dens[randomInt(rng, 0, dens.length - 1)];
  const numA = randomInt(rng, 1, denA - 1);
  const numB = randomInt(rng, 1, denB - 1);

  if (mode === 'M2') {
    const left = numA * denB;
    const right = numB * denA;
    const sym = left > right ? '>' : left < right ? '<' : '=';
    return {
      index,
      prompt: `比較大小：${numA}/${denA} ○ ${numB}/${denB}，填`,
      answerText: sym,
      visual: { kind: 'fraction-wall', numA, denA, numB, denB, ask: 'compare', answerText: sym },
    };
  }

  const rawNum = numA * denB + numB * denA;
  const rawDen = denA * denB;
  const g = gcd(rawNum, rawDen);
  const sn = rawNum / g;
  const sd = rawDen / g;
  const ans = sd === 1 ? String(sn) : `${sn}/${sd}`;
  return {
    index,
    prompt: `${numA}/${denA} + ${numB}/${denB} =`,
    answerText: ans,
    visual: { kind: 'fraction-wall', numA, denA, numB, denB, ask: 'add', answerText: ans },
  };
}

export const FRACTION_WALL_SPEC: ToolSpec = {
  code: 'FW',
  id: 'fraction-wall',
  title: '分數牆（Fraction Wall）',
  defaultSheetTitle: '國小數學分數牆練習卷',
  modes: [
    { value: 'M1', label: '看圖找等值分數' },
    { value: 'M2', label: '看圖比較分數大小' },
    { value: 'M3', label: '分數牆異分母相加' },
  ],
  levels: [
    { value: 'L1', label: '基礎（分母 2～6）' },
    { value: 'L2', label: '標準（分母 2～10）' },
    { value: 'L3', label: '進階（綜合通分）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 10,
  preferredCols: 2,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleFractionWall(rng, mode, level, idx)),
};

/* 6. Magic Square (China / Europe) */
const BASE_MAGIC_3X3: number[][] = [
  [8, 1, 6],
  [3, 5, 7],
  [4, 9, 2],
];

function transformSquare(grid: number[][], rot: number, flip: boolean): number[][] {
  let current = grid.map((row) => [...row]);
  for (let r = 0; r < rot; r += 1) {
    current = [0, 1, 2].map((rowIdx) => [0, 1, 2].map((colIdx) => current[2 - colIdx][rowIdx]));
  }
  if (flip) {
    current = current.map((row) => [...row].reverse());
  }
  return current;
}

function sampleMagicSquare(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  const rot = randomInt(rng, 0, 3);
  const flip = rng() < 0.5;
  const step = mode === 'M3' ? randomInt(rng, 2, 3) : level === 'L3' ? 2 : 1;
  const offset = mode === 'M3' ? randomInt(rng, 2, 12) : level === 'L1' ? 0 : randomInt(rng, 1, 6);
  const transformed = transformSquare(BASE_MAGIC_3X3, rot, flip).map((row) =>
    row.map((val) => val * step + offset),
  );
  const magicSum = transformed[0][0] + transformed[0][1] + transformed[0][2];

  const maskCount = mode === 'M1' ? 3 : mode === 'M2' ? 4 : 5;
  const masked = [
    [false, false, false],
    [false, false, false],
    [false, false, false],
  ];
  const positions: [number, number][] = [
    [0, 0], [0, 1], [0, 2],
    [1, 0], [1, 1], [1, 2],
    [2, 0], [2, 1], [2, 2],
  ];
  for (let i = positions.length - 1; i > 0; i -= 1) {
    const j = randomInt(rng, 0, i);
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  for (let k = 0; k < maskCount; k += 1) {
    const [r, c] = positions[k];
    masked[r][c] = true;
  }

  return {
    index,
    prompt: `每行每列斜線和 = ${magicSum}`,
    answerText: transformed.map((row) => row.join(' ')).join(' / '),
    visual: { kind: 'magic-square', grid: transformed, masked, magicSum },
  };
}

export const MAGIC_SQUARE_SPEC: ToolSpec = {
  code: 'MS',
  id: 'magic-square',
  title: '魔方陣（Magic Square）',
  defaultSheetTitle: '國小數學魔方陣謎題練習卷',
  modes: [
    { value: 'M1', label: '入門 3×3（挖空 3 格）' },
    { value: 'M2', label: '標準 3×3（挖空 4 格）' },
    { value: 'M3', label: '挑戰 3×3（大數挖空 5 格）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（1～9，和為 15）' },
    { value: 'L2', label: '標準（平移魔方陣）' },
    { value: 'L3', label: '進階（倍數平移）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 9,
  preferredCols: 3,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleMagicSquare(rng, mode, level, idx)),
};

/* 7. Base-10 Blocks (UK / Montessori) */
function sampleBase10Blocks(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  const maxH = level === 'L1' ? 0 : level === 'L2' ? 2 : 3;
  const hundreds = maxH > 0 ? randomInt(rng, 1, maxH) : 0;
  const tens = randomInt(rng, 1, level === 'L1' ? 6 : 8);
  const ones = randomInt(rng, 2, 9);
  const total = hundreds * 100 + tens * 10 + ones;

  if (mode === 'M1') {
    return {
      index,
      prompt: '積木代表數字 =',
      answerText: String(total),
      visual: { kind: 'base10-blocks', hundreds, tens, ones, answer: total },
    };
  }
  if (mode === 'M2') {
    const extraOnes = randomInt(rng, 2, 9);
    const ans = total + extraOnes;
    return {
      index,
      prompt: `再加 ${extraOnes} 個小方塊 =`,
      answerText: String(ans),
      visual: { kind: 'base10-blocks', hundreds, tens, ones, answer: ans },
    };
  }
  const subtractOnes = randomInt(rng, 1, ones - 1);
  const ans = total - subtractOnes;
  return {
    index,
    prompt: `拿走劃掉的 ${subtractOnes} 個 =`,
    answerText: String(ans),
    visual: { kind: 'base10-blocks', hundreds, tens, ones, subtractOnes, answer: ans },
  };
}

export const BASE10_BLOCKS_SPEC: ToolSpec = {
  code: 'BB',
  id: 'base10-blocks',
  title: '位值積木（Base-10 Blocks）',
  defaultSheetTitle: '國小數學位值積木練習卷',
  modes: [
    { value: 'M1', label: '看積木寫數字' },
    { value: 'M2', label: '積木加法' },
    { value: 'M3', label: '積木減法（劃掉方塊）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（十與個位）' },
    { value: 'L2', label: '標準（含百格板）' },
    { value: 'L3', label: '進階（三位數）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L2',
  defaultCount: 10,
  preferredCols: 2,
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleBase10Blocks(rng, mode, level, idx)),
};

/* 8. Vedic Math Speed Grid (India) */
function sampleVedicMath(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  if (mode === 'M1') {
    /* Same tens digit, units sum to 10 */
    const maxHead = level === 'L1' ? 5 : level === 'L2' ? 9 : 12;
    const head = randomInt(rng, 1, maxHead);
    const u1 = randomInt(rng, 1, 9);
    const u2 = 10 - u1;
    const a = head * 10 + u1;
    const b = head * 10 + u2;
    const leftPart = head * (head + 1);
    const rightPart = String(u1 * u2).padStart(2, '0');
    return {
      index,
      prompt: `${a} × ${b} =`,
      answerText: String(a * b),
      visual: {
        kind: 'vedic-math',
        a,
        b,
        strategy: 'same-head',
        hintLeft: `${head}×${head + 1}=${leftPart}`,
        hintRight: `${u1}×${u2}=${rightPart}`,
        answer: a * b,
      },
    };
  }
  if (mode === 'M2') {
    /* Near-100 base method */
    const maxDiff = level === 'L1' ? 5 : level === 'L2' ? 9 : 14;
    const d1 = randomInt(rng, 1, maxDiff);
    const d2 = randomInt(rng, 1, maxDiff);
    const a = 100 - d1;
    const b = 100 - d2;
    return {
      index,
      prompt: `${a} × ${b} =`,
      answerText: String(a * b),
      visual: {
        kind: 'vedic-math',
        a,
        b,
        strategy: 'near-100',
        hintLeft: `差 -${d1}, -${d2}`,
        hintRight: `${a - d2} | ${String(d1 * d2).padStart(2, '0')}`,
        answer: a * b,
      },
    };
  }
  /* M3: Multiply by 11 */
  const a =
    level === 'L1'
      ? randomInt(rng, 12, 45)
      : level === 'L2'
        ? randomInt(rng, 23, 89)
        : randomInt(rng, 112, 489);
  const b = 11;
  return {
    index,
    prompt: `${a} × 11 =`,
    answerText: String(a * b),
    visual: {
      kind: 'vedic-math',
      a,
      b,
      strategy: 'mul-11',
      hintLeft: '首尾拉開',
      hintRight: '相鄰相加',
      answer: a * b,
    },
  };
}

export const VEDIC_MATH_SPEC: ToolSpec = {
  code: 'VD',
  id: 'vedic-math',
  title: '吠陀速算格（Vedic Math）',
  defaultSheetTitle: '國小數學印度吠陀速算練習卷',
  modes: [
    { value: 'M1', label: '同頭尾合十（如 34×36）' },
    { value: 'M2', label: '近百數速算（如 97×96）' },
    { value: 'M3', label: '乘以 11 速算' },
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
  generate: (mode, level, count, seed) =>
    generateUnique(count, seed, (rng, idx) => sampleVedicMath(rng, mode, level, idx)),
};
