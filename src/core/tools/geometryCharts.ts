import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;
const BAR_TOPICS = [
  { title: '班上最喜歡的水果', labels: ['蘋果', '香蕉', '葡萄', '橘子'] },
  { title: '圖書館借閱統計', labels: ['故事', '科學', '漫畫', '歷史'] },
  { title: '社團報名人數', labels: ['桌球', '美術', '程式', '直笛'] },
];

function sampleGeometry(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const maxSide = level === 'L1' ? 12 : level === 'L2' ? 20 : 35;
  const ask: 'area' | 'perimeter' = mode === 'M1' ? 'perimeter' : 'area';

  if (ask === 'perimeter') {
    const isSquare = rng() < 0.4;
    const width = randomInt(rng, 3, maxSide);
    const height = isSquare ? width : randomInt(rng, 3, maxSide);
    const ans = isSquare ? width * 4 : (width + height) * 2;
    return {
      index,
      prompt: `求此${isSquare ? '正方形' : '長方形'}的周長：`,
      answerText: `${ans} cm`,
      visual: {
        kind: 'geometry',
        shape: isSquare ? 'square' : 'rect',
        width,
        height,
        ask: 'perimeter',
        unit: 'cm',
      },
    };
  }

  const shapes: ('rect' | 'square' | 'triangle' | 'parallelogram')[] =
    level === 'L1' ? ['rect', 'square'] : ['rect', 'square', 'triangle', 'parallelogram'];
  const shape = shapes[randomInt(rng, 0, shapes.length - 1)];
  let width = randomInt(rng, 4, maxSide);
  const height = shape === 'square' ? width : randomInt(rng, 4, maxSide);
  if (shape === 'triangle' && (width * height) % 2 !== 0) {
    width += 1;
  }
  const area = shape === 'triangle' ? (width * height) / 2 : width * height;
  const nameMap = { rect: '長方形', square: '正方形', triangle: '三角形', parallelogram: '平行四邊形' };
  return {
    index,
    prompt: `求此${nameMap[shape]}的面積：`,
    answerText: `${area} cm²`,
    visual: { kind: 'geometry', shape, width, height, ask: 'area', unit: 'cm' },
  };
}

function sampleBarChart(rng: RngFn, level: string, index: number): GenericMathProblem {
  const topic = BAR_TOPICS[randomInt(rng, 0, BAR_TOPICS.length - 1)];
  const maxVal = level === 'L1' ? 10 : level === 'L2' ? 20 : 40;
  const values = topic.labels.map(() => randomInt(rng, 2, maxVal));
  const askType = randomInt(rng, 0, 2);

  if (askType === 0) {
    const sum = values.reduce((acc, v) => acc + v, 0);
    return {
      index,
      prompt: '全部共有多少人？',
      answerText: `${sum} 人`,
      visual: {
        kind: 'bar-chart',
        title: topic.title,
        labels: topic.labels,
        values,
        question: '全部共有多少人？',
      },
    };
  }
  if (askType === 1) {
    const maxV = Math.max(...values);
    const minV = Math.min(...values);
    return {
      index,
      prompt: '最多與最少相差幾人？',
      answerText: `${maxV - minV} 人`,
      visual: {
        kind: 'bar-chart',
        title: topic.title,
        labels: topic.labels,
        values,
        question: '最多與最少相差幾人？',
      },
    };
  }
  const idxA = 0;
  const idxB = 2;
  const sumTwo = values[idxA] + values[idxB];
  const q = `「${topic.labels[idxA]}」與「${topic.labels[idxB]}」共幾人？`;
  return {
    index,
    prompt: q,
    answerText: `${sumTwo} 人`,
    visual: {
      kind: 'bar-chart',
      title: topic.title,
      labels: topic.labels,
      values,
      question: q,
    },
  };
}

function generateGeometryCharts(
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
        mode === 'M3' ? sampleBarChart(rng, level, i) : sampleGeometry(rng, mode, level, i);
      const key = JSON.stringify(candidate.visual);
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

export const GEOMETRY_CHARTS_SPEC: ToolSpec = {
  code: 'GC',
  id: 'geometry-charts',
  title: '幾何圖形與統計表',
  defaultSheetTitle: '國小數學幾何與統計練習卷',
  modes: [
    { value: 'M1', label: '周長計算（圖形）' },
    { value: 'M2', label: '面積計算（圖形）' },
    { value: 'M3', label: '長條統計圖判讀' },
  ],
  levels: [
    { value: 'L1', label: '基礎（三年級）' },
    { value: 'L2', label: '標準（四年級）' },
    { value: 'L3', label: '進階（五年級）' },
  ],
  defaultMode: 'M2',
  defaultLevel: 'L2',
  defaultCount: 8,
  preferredCols: 2,
  generate: generateGeometryCharts,
};
