import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleCherryAdd(rng: RngFn, level: string, index: number): GenericMathProblem {
  const a = level === 'L1' ? randomInt(rng, 6, 9) : randomInt(rng, 16, 29);
  const needToTen = 10 - (a % 10);
  const part1 = needToTen === 10 ? 1 : needToTen;
  const part2 = randomInt(rng, 1, 9 - part1 > 0 ? 9 - part1 : 5);
  const b = part1 + part2;
  const answer = a + b;
  return {
    index,
    prompt: `${a} + ${b} =`,
    answerText: String(answer),
    detailText: `將 ${b} 拆成 ${part1} 和 ${part2}，先湊整十`,
    visual: {
      kind: 'cherry-decomp',
      operator: '+',
      a,
      b,
      splitTarget: 'b',
      part1,
      part2,
      answer,
    },
  };
}

function sampleCherrySub(rng: RngFn, level: string, index: number): GenericMathProblem {
  const tens = level === 'L1' ? 10 : randomInt(rng, 1, 3) * 10;
  const units = randomInt(rng, 1, 8);
  const a = tens + units;
  const b = randomInt(rng, units + 1, 9);
  const answer = a - b;
  const part1 = tens;
  const part2 = units;
  return {
    index,
    prompt: `${a} - ${b} =`,
    answerText: String(answer),
    detailText: `將 ${a} 拆成 ${part1} 和 ${part2}，先算 ${part1} - ${b} + ${part2}`,
    visual: {
      kind: 'cherry-decomp',
      operator: '-',
      a,
      b,
      splitTarget: 'a',
      part1,
      part2,
      answer,
    },
  };
}

function generateCherryProblems(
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
          ? sampleCherryAdd(rng, level, i)
          : mode === 'M2'
            ? sampleCherrySub(rng, level, i)
            : rng() < 0.5
              ? sampleCherryAdd(rng, level, i)
              : sampleCherrySub(rng, level, i);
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

export const CHERRY_DECOMP_SPEC: ToolSpec = {
  code: 'CD',
  id: 'cherry-decomp',
  title: '櫻桃分解法 [日本]',
  defaultSheetTitle: '日本櫻桃分解法（湊十法）練習卷',
  modes: [
    { value: 'M1', label: '進位加法（拆後數湊十）' },
    { value: 'M2', label: '退位減法（拆被減數）' },
    { value: 'M3', label: '加減混合' },
  ],
  levels: [
    { value: 'L1', label: '基礎（20以內湊十）' },
    { value: 'L2', label: '進階（40以內進退位）' },
    { value: 'L3', label: '挑戰（綜合練習）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 27,
  preferredCols: 3,
  generate: generateCherryProblems,
};
