import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function splitPlaceValues(n: number): number[] {
  const parts: number[] = [];
  const str = String(n);
  for (let i = 0; i < str.length; i += 1) {
    const digit = Number(str[i]);
    if (digit > 0) {
      parts.push(digit * Math.pow(10, str.length - 1 - i));
    }
  }
  return parts;
}

function sampleAreaModel(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const a =
    mode === 'M1'
      ? randomInt(rng, 12, 98)
      : mode === 'M2'
        ? randomInt(rng, 12, 98)
        : randomInt(rng, 112, level === 'L3' ? 498 : 298);
  const b =
    mode === 'M1'
      ? randomInt(rng, 2, 9)
      : randomInt(rng, 12, level === 'L1' ? 39 : 89);

  const aParts = splitPlaceValues(a);
  const bParts = splitPlaceValues(b);
  if (aParts.length < 2) {
    return sampleAreaModel(rng, mode, level, index);
  }
  const cells = bParts.map((bp) => aParts.map((ap) => ap * bp));
  const answer = a * b;

  return {
    index,
    prompt: `${a} × ${b} =`,
    answerText: String(answer),
    detailText: `(${aParts.join(' + ')}) × (${bParts.join(' + ')}) = ${answer}`,
    visual: { kind: 'area-model', a, b, aParts, bParts, cells, answer },
  };
}

function generateAreaModelProblems(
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
      const candidate = sampleAreaModel(rng, mode, level, i);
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

export const AREA_MODEL_SPEC: ToolSpec = {
  code: 'AM',
  id: 'area-model',
  title: '面積模型乘法 [美國]',
  defaultSheetTitle: '美國面積模型乘法（Area Model）練習卷',
  modes: [
    { value: 'M1', label: '二位數 × 一位數（2格）' },
    { value: 'M2', label: '二位數 × 二位數（4格）' },
    { value: 'M3', label: '三位數 × 二位數（6格）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（三年級）' },
    { value: 'L2', label: '標準（四年級）' },
    { value: 'L3', label: '進階（五年級）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L2',
  defaultCount: 18,
  preferredCols: 3,
  generate: generateAreaModelProblems,
};
