import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

function shuffleNumbers(rng: RngFn, items: number[]): number[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(rng, 0, i);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildGridProblem(
  rng: RngFn,
  mode: string,
  level: string,
  index: number,
): GenericMathProblem {
  const size = level === 'L1' ? 5 : 10;
  const operator: '+' | '-' | '×' = mode === 'M1' ? '+' : mode === 'M2' ? '-' : '×';

  const baseCols =
    size === 5
      ? shuffleNumbers(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5)
      : shuffleNumbers(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);

  const baseRows =
    operator === '-'
      ? shuffleNumbers(
          rng,
          Array.from({ length: size }, (_, idx) => (level === 'L3' ? 15 + idx : 10 + idx)),
        )
      : size === 5
        ? shuffleNumbers(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5)
        : shuffleNumbers(
            rng,
            level === 'L3' ? [2, 3, 4, 5, 6, 7, 8, 9, 11, 12] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
          );

  const grid = baseRows.map((r) =>
    baseCols.map((c) => (operator === '+' ? r + c : operator === '-' ? r - c : r * c)),
  );

  const firstRowSummary = grid[0].join(' ');
  return {
    index,
    prompt: `${size}×${size} 百格${operator === '+' ? '加法' : operator === '-' ? '減法' : '乘法'}（計時：____分____秒）`,
    answerText: `首列：${firstRowSummary}…（完整解答請切換「完整答案卷」）`,
    visual: {
      kind: 'hundred-grid',
      operator,
      colHeaders: baseCols,
      rowHeaders: baseRows,
      grid,
    },
  };
}

function generateHundredGrid(
  mode: string,
  level: string,
  count: number,
  seed: number,
): GenericMathProblem[] {
  const rng = createMulberry32(seed);
  const safeCount = Math.min(count, 20);
  const list: GenericMathProblem[] = [];
  for (let i = 1; i <= safeCount; i += 1) {
    list.push(buildGridProblem(rng, mode, level, i));
  }
  return list;
}

export const HUNDRED_GRID_SPEC: ToolSpec = {
  code: 'HG',
  id: 'hundred-grid',
  title: '百格計算 [日本]',
  defaultSheetTitle: '日本百格計算（百ます計算）練習卷',
  modes: [
    { value: 'M1', label: '百格加法' },
    { value: 'M2', label: '百格減法（不為負）' },
    { value: 'M3', label: '百格乘法' },
  ],
  levels: [
    { value: 'L1', label: '入門（5×5＝25格）' },
    { value: 'L2', label: '標準（10×10＝100格）' },
    { value: 'L3', label: '進階（含 11～12 進階表）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L2',
  defaultCount: 2,
  preferredCols: 1,
  generate: generateHundredGrid,
};
