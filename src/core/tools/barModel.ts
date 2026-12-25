import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;
const LABEL_PAIRS: [string, string][] = [
  ['蘋果', '橘子'],
  ['紅球', '藍球'],
  ['故事書', '漫畫書'],
  ['哥哥', '妹妹'],
  ['鉛筆', '橡皮擦'],
];

function sampleBarModel(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const [labelA, labelB] = LABEL_PAIRS[randomInt(rng, 0, LABEL_PAIRS.length - 1)];
  const maxVal = level === 'L1' ? 20 : level === 'L2' ? 60 : 150;
  const partAVal = randomInt(rng, 5, maxVal);
  const partBVal =
    mode === 'M3'
      ? partAVal * randomInt(rng, 2, level === 'L1' ? 3 : 5)
      : randomInt(rng, 4, maxVal);
  const totalVal = partAVal + partBVal;

  if (mode === 'M1') {
    return {
      index,
      prompt: `${labelA}有 ${partAVal} 個，${labelB}有 ${partBVal} 個，合起來共有幾個？`,
      answerText: `${totalVal} 個`,
      visual: {
        kind: 'bar-model',
        partALabel: labelA,
        partBLabel: labelB,
        partAVal,
        partBVal,
        totalVal,
        ask: 'total',
      },
    };
  }

  if (mode === 'M2') {
    return {
      index,
      prompt: `${labelA}與${labelB}共有 ${totalVal} 個，其中${labelA}有 ${partAVal} 個，${labelB}有幾個？`,
      answerText: `${partBVal} 個`,
      visual: {
        kind: 'bar-model',
        partALabel: labelA,
        partBLabel: labelB,
        partAVal,
        partBVal,
        totalVal,
        ask: 'partB',
      },
    };
  }

  /* M3: Comparison / multiple difference */
  const diff = Math.abs(partBVal - partAVal);
  return {
    index,
    prompt: `${labelA}有 ${partAVal} 個，${labelB}有 ${partBVal} 個，兩者相差幾個？`,
    answerText: `${diff} 個`,
    visual: {
      kind: 'bar-model',
      partALabel: labelA,
      partBLabel: labelB,
      partAVal,
      partBVal,
      totalVal,
      ask: 'diff',
    },
  };
}

function generateBarModelProblems(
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
      const candidate = sampleBarModel(rng, mode, level, i);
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

export const BAR_MODEL_SPEC: ToolSpec = {
  code: 'BM',
  id: 'bar-model',
  title: '條狀圖解應用題 [新加坡]',
  defaultSheetTitle: '新加坡條狀圖解（Bar Model）練習卷',
  modes: [
    { value: 'M1', label: '部分合起來（求總數）' },
    { value: 'M2', label: '已知總數（求另一部分）' },
    { value: 'M3', label: '倍數與相差比較' },
  ],
  levels: [
    { value: 'L1', label: '基礎（二年級）' },
    { value: 'L2', label: '標準（三年級）' },
    { value: 'L3', label: '進階（四年級）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L2',
  defaultCount: 8,
  preferredCols: 2,
  generate: generateBarModelProblems,
};
