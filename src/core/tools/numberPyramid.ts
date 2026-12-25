import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function samplePyramid(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const height = level === 'L1' ? 3 : 4;
  const maxBase = level === 'L1' ? 9 : level === 'L2' ? 15 : 30;
  const baseRow = Array.from({ length: height }, () => randomInt(rng, 2, maxBase));

  const rows: number[][] = [baseRow];
  for (let r = 1; r < height; r += 1) {
    const prev = rows[r - 1];
    const next: number[] = [];
    for (let c = 0; c < prev.length - 1; c += 1) {
      next.push(prev[c] + prev[c + 1]);
    }
    rows.push(next);
  }

  /* rows[0] is bottom, reverse so rowsTopDown[0] is apex */
  const rowsTopDown = [...rows].reverse();
  const masked = rowsTopDown.map((row, rowIdx) => {
    if (mode === 'M1') {
      /* Bottom-up addition: show bottom row, hide upper rows */
      return row.map(() => rowIdx < height - 1);
    }
    /* M2: Mixed reverse subtraction puzzle (always uniquely solvable) */
    if (rowIdx === 0) {
      return [false];
    }
    if (rowIdx === height - 1) {
      return row.map((_, colIdx) => colIdx % 2 === 1);
    }
    return row.map((_, colIdx) => colIdx > 0);
  });

  const topVal = rowsTopDown[0][0];
  const answerSummary = rowsTopDown.map((row) => `[${row.join(',')}]`).join(' ');
  return {
    index,
    prompt: '每一格數字等於下方相鄰兩格之和，請填入空格',
    answerText: `頂層 ${topVal}（全圖：${answerSummary}）`,
    visual: { kind: 'number-pyramid', rows: rowsTopDown, masked },
  };
}

function generatePyramidProblems(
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
      const candidate = samplePyramid(rng, mode, level, i);
      if (!used.has(candidate.answerText)) {
        used.add(candidate.answerText);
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

export const NUMBER_PYRAMID_SPEC: ToolSpec = {
  code: 'NP',
  id: 'number-pyramid',
  title: '算式金字塔 [德國/瑞士]',
  defaultSheetTitle: '德國／瑞士算式金字塔（Number Pyramid）練習卷',
  modes: [
    { value: 'M1', label: '由下往上加（標準加法）' },
    { value: 'M2', label: '混合挖空逆推（加減互逆）' },
  ],
  levels: [
    { value: 'L1', label: '基礎（3 層金字塔）' },
    { value: 'L2', label: '標準（4 層金字塔）' },
    { value: 'L3', label: '進階（4 層大數字）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 21,
  preferredCols: 3,
  generate: generatePyramidProblems,
};
