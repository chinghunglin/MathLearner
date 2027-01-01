import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolOptionDef, ToolSpec } from './toolTypes';

interface AbacusLevelSpec {
  level: string;
  label: string;
  addSubMinDigits: number;
  addSubMaxDigits: number;
  rows: number;
  allowSubtract: boolean;
  mulDigitsA: number;
  mulDigitsB: number;
  divQuotientDigits: number;
  divDivisorDigits: number;
}

const MAX_RETRIES = 120;

/* Taiwan Chinese Abacus & Mental Arithmetic Association style 12-kyu (easiest) to 1-kyu (hardest) */
const ABACUS_LEVELS: AbacusLevelSpec[] = [
  { level: 'L12', label: '12 級（1位・3口無減）', addSubMinDigits: 1, addSubMaxDigits: 1, rows: 3, allowSubtract: false, mulDigitsA: 1, mulDigitsB: 1, divQuotientDigits: 1, divDivisorDigits: 1 },
  { level: 'L11', label: '11 級（1位・4口含減）', addSubMinDigits: 1, addSubMaxDigits: 1, rows: 4, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 1, divDivisorDigits: 1 },
  { level: 'L10', label: '10 級（1～2位・5口 / 2×1位）', addSubMinDigits: 1, addSubMaxDigits: 2, rows: 5, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L9', label: '9 級（2位・5口 / 2×1位）', addSubMinDigits: 2, addSubMaxDigits: 2, rows: 5, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L8', label: '8 級（2位・6口 / 3×1位）', addSubMinDigits: 2, addSubMaxDigits: 2, rows: 6, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L7', label: '7 級（2～3位・6口 / 3×1位）', addSubMinDigits: 2, addSubMaxDigits: 3, rows: 6, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 1, divQuotientDigits: 3, divDivisorDigits: 1 },
  { level: 'L6', label: '6 級（3位・7口 / 2×2位）', addSubMinDigits: 3, addSubMaxDigits: 3, rows: 7, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 2, divQuotientDigits: 2, divDivisorDigits: 2 },
  { level: 'L5', label: '5 級（3位・8口 / 3×2位）', addSubMinDigits: 3, addSubMaxDigits: 3, rows: 8, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 2, divQuotientDigits: 3, divDivisorDigits: 2 },
  { level: 'L4', label: '4 級（3～4位・8口 / 3×2位）', addSubMinDigits: 3, addSubMaxDigits: 4, rows: 8, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 2, divQuotientDigits: 3, divDivisorDigits: 2 },
  { level: 'L3', label: '3 級（4位・9口 / 4×2位）', addSubMinDigits: 4, addSubMaxDigits: 4, rows: 9, allowSubtract: true, mulDigitsA: 4, mulDigitsB: 2, divQuotientDigits: 3, divDivisorDigits: 2 },
  { level: 'L2', label: '2 級（4～5位・9口 / 3×3位）', addSubMinDigits: 4, addSubMaxDigits: 5, rows: 9, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 3, divQuotientDigits: 3, divDivisorDigits: 3 },
  { level: 'L1', label: '1 級（5～6位・10口 / 4×3位）', addSubMinDigits: 5, addSubMaxDigits: 6, rows: 10, allowSubtract: true, mulDigitsA: 4, mulDigitsB: 3, divQuotientDigits: 4, divDivisorDigits: 3 },
];

const MENTAL_ABACUS_LEVELS: AbacusLevelSpec[] = [
  { level: 'L12', label: '12 級（1位・3口無減）', addSubMinDigits: 1, addSubMaxDigits: 1, rows: 3, allowSubtract: false, mulDigitsA: 1, mulDigitsB: 1, divQuotientDigits: 1, divDivisorDigits: 1 },
  { level: 'L11', label: '11 級（1位・4口無減）', addSubMinDigits: 1, addSubMaxDigits: 1, rows: 4, allowSubtract: false, mulDigitsA: 1, mulDigitsB: 1, divQuotientDigits: 1, divDivisorDigits: 1 },
  { level: 'L10', label: '10 級（1位・4口含減）', addSubMinDigits: 1, addSubMaxDigits: 1, rows: 4, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 1, divDivisorDigits: 1 },
  { level: 'L9', label: '9 級（1位・5口含減）', addSubMinDigits: 1, addSubMaxDigits: 1, rows: 5, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L8', label: '8 級（1～2位・5口 / 2×1位）', addSubMinDigits: 1, addSubMaxDigits: 2, rows: 5, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L7', label: '7 級（2位・5口 / 2×1位）', addSubMinDigits: 2, addSubMaxDigits: 2, rows: 5, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L6', label: '6 級（2位・6口 / 3×1位）', addSubMinDigits: 2, addSubMaxDigits: 2, rows: 6, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 1, divQuotientDigits: 2, divDivisorDigits: 1 },
  { level: 'L5', label: '5 級（2位・7口 / 3×1位）', addSubMinDigits: 2, addSubMaxDigits: 2, rows: 7, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 1, divQuotientDigits: 3, divDivisorDigits: 1 },
  { level: 'L4', label: '4 級（2～3位・7口 / 2×2位）', addSubMinDigits: 2, addSubMaxDigits: 3, rows: 7, allowSubtract: true, mulDigitsA: 2, mulDigitsB: 2, divQuotientDigits: 2, divDivisorDigits: 2 },
  { level: 'L3', label: '3 級（3位・8口 / 3×2位）', addSubMinDigits: 3, addSubMaxDigits: 3, rows: 8, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 2, divQuotientDigits: 3, divDivisorDigits: 2 },
  { level: 'L2', label: '2 級（3位・9口 / 3×2位）', addSubMinDigits: 3, addSubMaxDigits: 3, rows: 9, allowSubtract: true, mulDigitsA: 3, mulDigitsB: 2, divQuotientDigits: 3, divDivisorDigits: 2 },
  { level: 'L1', label: '1 級（3～4位・10口 / 4×2位）', addSubMinDigits: 3, addSubMaxDigits: 4, rows: 10, allowSubtract: true, mulDigitsA: 4, mulDigitsB: 2, divQuotientDigits: 3, divDivisorDigits: 2 },
];

function sampleByDigits(rng: RngFn, digits: number): number {
  if (digits <= 1) {
    return randomInt(rng, 2, 9);
  }
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return randomInt(rng, min, max);
}

function sampleAddSubColumn(
  rng: RngFn,
  spec: AbacusLevelSpec,
  index: number,
): GenericMathProblem {
  const numbers: number[] = [];
  let running = 0;

  for (let row = 0; row < spec.rows; row += 1) {
    const digits = randomInt(rng, spec.addSubMinDigits, spec.addSubMaxDigits);
    const mag = sampleByDigits(rng, digits);
    const shouldSubtract =
      spec.allowSubtract && row > 0 && running > mag && rng() < 0.35;
    const signed = shouldSubtract ? -mag : mag;
    numbers.push(signed);
    running += signed;
  }

  const prompt = numbers
    .map((n, idx) => (idx === 0 ? String(n) : n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`))
    .join(' ');

  return {
    index,
    prompt: `${prompt} =`,
    answerText: String(running),
    visual: { kind: 'abacus-column', numbers, answer: running },
  };
}

function sampleMulProblem(
  rng: RngFn,
  spec: AbacusLevelSpec,
  index: number,
): GenericMathProblem {
  const a = sampleByDigits(rng, spec.mulDigitsA);
  const b = sampleByDigits(rng, spec.mulDigitsB);
  const answer = a * b;
  return {
    index,
    prompt: `${a} × ${b} =`,
    answerText: String(answer),
    visual: { kind: 'text' },
  };
}

function sampleDivProblem(
  rng: RngFn,
  spec: AbacusLevelSpec,
  index: number,
): GenericMathProblem {
  const divisor = sampleByDigits(rng, spec.divDivisorDigits);
  const quotient = sampleByDigits(rng, spec.divQuotientDigits);
  const dividend = divisor * quotient;
  return {
    index,
    prompt: `${dividend} ÷ ${divisor} =`,
    answerText: String(quotient),
    visual: { kind: 'text' },
  };
}

function resolveLevelSpec(levels: AbacusLevelSpec[], level: string): AbacusLevelSpec {
  return levels.find((item) => item.level === level) ?? levels[0];
}

function pickModeCandidate(
  rng: RngFn,
  mode: string,
  levelSpec: AbacusLevelSpec,
  index: number,
): GenericMathProblem {
  if (mode === 'M1') {
    return sampleAddSubColumn(rng, levelSpec, index);
  }
  if (mode === 'M2') {
    return sampleMulProblem(rng, levelSpec, index);
  }
  return sampleDivProblem(rng, levelSpec, index);
}

function createGenerator(levels: AbacusLevelSpec[]) {
  return (mode: string, level: string, count: number, seed: number): GenericMathProblem[] => {
    const rng = createMulberry32(seed);
    const levelSpec = resolveLevelSpec(levels, level);
    const used = new Set<string>();
    const list: GenericMathProblem[] = [];

    for (let i = 1; i <= count; i += 1) {
      let chosen: GenericMathProblem | null = null;
      for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
        const candidate = pickModeCandidate(rng, mode, levelSpec, i);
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
  };
}

function toLevelOptions(levels: AbacusLevelSpec[]): ToolOptionDef[] {
  return levels.map((item) => ({ value: item.level, label: item.label }));
}

export const ABACUS_CALC_SPEC: ToolSpec = {
  code: 'AB',
  id: 'abacus-calc',
  title: '珠算練習',
  defaultSheetTitle: '國小數學珠算檢定練習卷',
  modes: [
    { value: 'M1', label: '加減算（直式連加減）' },
    { value: 'M2', label: '乘算' },
    { value: 'M3', label: '除算' },
  ],
  levels: toLevelOptions(ABACUS_LEVELS),
  defaultMode: 'M1',
  defaultLevel: 'L12',
  defaultCount: 15,
  preferredCols: 5,
  generate: createGenerator(ABACUS_LEVELS),
};

export const MENTAL_ABACUS_SPEC: ToolSpec = {
  code: 'MA',
  id: 'mental-abacus',
  title: '心算練習',
  defaultSheetTitle: '國小數學心算檢定練習卷',
  modes: [
    { value: 'M1', label: '加減心算（直式連加減）' },
    { value: 'M2', label: '乘心算' },
    { value: 'M3', label: '除心算' },
  ],
  levels: toLevelOptions(MENTAL_ABACUS_LEVELS),
  defaultMode: 'M1',
  defaultLevel: 'L12',
  defaultCount: 15,
  preferredCols: 5,
  generate: createGenerator(MENTAL_ABACUS_LEVELS),
};
