import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleLength(rng: RngFn, level: string, index: number): GenericMathProblem {
  const pick = randomInt(rng, 0, level === 'L1' ? 1 : 2);
  if (pick === 0) {
    const m = randomInt(rng, 1, 9);
    const cm = randomInt(rng, 5, 95);
    return {
      index,
      prompt: `${m} 公尺 ${cm} 公分 = （      ）公分`,
      answerText: `${m * 100 + cm} 公分`,
      visual: { kind: 'text' },
    };
  }
  if (pick === 1) {
    const cm = randomInt(rng, 2, 25);
    const mm = randomInt(rng, 1, 9);
    return {
      index,
      prompt: `${cm} 公分 ${mm} 毫米 = （      ）毫米`,
      answerText: `${cm * 10 + mm} 毫米`,
      visual: { kind: 'text' },
    };
  }
  const km = randomInt(rng, 1, 8);
  const m = randomInt(rng, 50, 950);
  return {
    index,
    prompt: `${km} 公里 ${m} 公尺 = （      ）公尺`,
    answerText: `${km * 1000 + m} 公尺`,
    visual: { kind: 'text' },
  };
}

function sampleWeightCapacity(rng: RngFn, level: string, index: number): GenericMathProblem {
  const isWeight = rng() < 0.5;
  const big = randomInt(rng, 1, level === 'L1' ? 5 : 12);
  const small = randomInt(rng, 50, 950);
  if (isWeight) {
    return {
      index,
      prompt: `${big} 公斤 ${small} 公克 = （      ）公克`,
      answerText: `${big * 1000 + small} 公克`,
      visual: { kind: 'text' },
    };
  }
  return {
    index,
    prompt: `${big} 公升 ${small} 毫升 = （      ）毫升`,
    answerText: `${big * 1000 + small} 毫升`,
    visual: { kind: 'text' },
  };
}

function sampleCoins(rng: RngFn, level: string, index: number): GenericMathProblem {
  const n100 = level === 'L1' ? 0 : randomInt(rng, 1, level === 'L2' ? 4 : 9);
  const n50 = randomInt(rng, 0, 3);
  const n10 = randomInt(rng, 1, 7);
  const n5 = randomInt(rng, 0, 3);
  const n1 = randomInt(rng, 1, 8);
  const total = n100 * 100 + n50 * 50 + n10 * 10 + n5 * 5 + n1;
  const parts: string[] = [];
  if (n100 > 0) parts.push(`${n100}張100元`);
  if (n50 > 0) parts.push(`${n50}個50元`);
  parts.push(`${n10}個10元`);
  if (n5 > 0) parts.push(`${n5}個5元`);
  parts.push(`${n1}個1元`);

  return {
    index,
    prompt: `${parts.join('、')}，共（      ）元`,
    answerText: `${total} 元`,
    visual: { kind: 'text' },
  };
}

function generateUnitsCoins(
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
          ? sampleLength(rng, level, i)
          : mode === 'M2'
            ? sampleWeightCapacity(rng, level, i)
            : sampleCoins(rng, level, i);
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

export const UNITS_COINS_SPEC: ToolSpec = {
  code: 'UC',
  id: 'units-coins',
  title: '單位與錢幣換算',
  defaultSheetTitle: '國小數學單位與錢幣換算練習卷',
  modes: [
    { value: 'M1', label: '長度單位換算' },
    { value: 'M2', label: '重量與容量換算' },
    { value: 'M3', label: '台幣錢幣計算' },
  ],
  levels: [
    { value: 'L1', label: '基礎（低年級）' },
    { value: 'L2', label: '標準（中年級）' },
    { value: 'L3', label: '進階（高年級）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L2',
  defaultCount: 16,
  preferredCols: 2,
  generate: generateUnitsCoins,
};
