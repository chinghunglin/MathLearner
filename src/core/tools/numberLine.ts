import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleNumberLine(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const operator: '+' | '-' = mode === 'M1' ? '+' : mode === 'M2' ? '-' : rng() < 0.5 ? '+' : '-';
  const maxStart = level === 'L1' ? 30 : level === 'L2' ? 70 : 180;
  const tensHopCount = level === 'L1' ? 1 : randomInt(rng, 1, level === 'L2' ? 3 : 4);
  const onesHop = randomInt(rng, 2, 9);
  const delta = tensHopCount * 10 + onesHop;

  const start =
    operator === '+'
      ? randomInt(rng, 12, maxStart)
      : randomInt(rng, delta + 5, Math.max(delta + 25, maxStart));
  const end = operator === '+' ? start + delta : start - delta;
  const hops = [...Array<number>(tensHopCount).fill(10), onesHop];

  return {
    index,
    prompt: `${start} ${operator} ${delta} =`,
    answerText: String(end),
    detailText: `從 ${start} 依序跳躍 ${hops.map((h) => `${operator}${h}`).join('、')}`,
    visual: { kind: 'number-line', start, hops, end, operator },
  };
}

function generateNumberLineProblems(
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
      const candidate = sampleNumberLine(rng, mode, level, i);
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

export const NUMBER_LINE_SPEC: ToolSpec = {
  code: 'NL',
  id: 'number-line',
  title: '數線跳躍 [荷蘭/美國]',
  defaultSheetTitle: '荷蘭／美國開放數線跳躍（Open Number Line）練習卷',
  modes: [
    { value: 'M1', label: '加法向右跳躍' },
    { value: 'M2', label: '減法向左跳躍' },
    { value: 'M3', label: '加減混合跳躍' },
  ],
  levels: [
    { value: 'L1', label: '基礎（50以內）' },
    { value: 'L2', label: '標準（100以內）' },
    { value: 'L3', label: '進階（200以內）' },
  ],
  defaultMode: 'M3',
  defaultLevel: 'L2',
  defaultCount: 16,
  preferredCols: 2,
  generate: generateNumberLineProblems,
};
