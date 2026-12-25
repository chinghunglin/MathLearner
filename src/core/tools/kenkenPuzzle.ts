import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, KenKenCage, ToolSpec } from './toolTypes';

function shuffleIndices(rng: RngFn, size: number): number[] {
  const arr = Array.from({ length: size }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randomInt(rng, 0, i);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function generateLatinSquare(rng: RngFn, size: number): number[][] {
  const rowPerm = shuffleIndices(rng, size);
  const colPerm = shuffleIndices(rng, size);
  const symPerm = shuffleIndices(rng, size).map((x) => x + 1);
  return rowPerm.map((r) => colPerm.map((c) => symPerm[(r + c) % size]));
}

function buildKenKenCages(
  rng: RngFn,
  solution: number[][],
  allowMultiply: boolean,
): KenKenCage[] {
  const size = solution.length;
  const visited = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const cages: KenKenCage[] = [];

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (visited[r][c]) {
        continue;
      }
      visited[r][c] = true;
      const neighbors: [number, number][] = [];
      if (c + 1 < size && !visited[r][c + 1]) neighbors.push([r, c + 1]);
      if (r + 1 < size && !visited[r + 1][c]) neighbors.push([r + 1, c]);

      if (neighbors.length > 0 && rng() < 0.8) {
        const [nr, nc] = neighbors[randomInt(rng, 0, neighbors.length - 1)];
        visited[nr][nc] = true;
        const v1 = solution[r][c];
        const v2 = solution[nr][nc];
        const pick = rng();
        if (allowMultiply && pick < 0.35) {
          cages.push({ cells: [[r, c], [nr, nc]], target: v1 * v2, operator: '×' });
        } else if (pick < 0.65) {
          cages.push({ cells: [[r, c], [nr, nc]], target: Math.abs(v1 - v2), operator: '-' });
        } else {
          cages.push({ cells: [[r, c], [nr, nc]], target: v1 + v2, operator: '+' });
        }
      } else {
        cages.push({ cells: [[r, c]], target: solution[r][c], operator: '' });
      }
    }
  }
  return cages;
}

function generateKenKenProblems(
  mode: string,
  level: string,
  count: number,
  seed: number,
): GenericMathProblem[] {
  const rng = createMulberry32(seed);
  const size = level === 'L1' ? 3 : 4;
  const allowMultiply = mode === 'M2';
  const safeCount = Math.min(count, 150);
  const list: GenericMathProblem[] = [];

  for (let i = 1; i <= safeCount; i += 1) {
    const solution = generateLatinSquare(rng, size);
    const cages = buildKenKenCages(rng, solution, allowMultiply);
    const solSummary = solution.map((row) => row.join('')).join(' / ');
    list.push({
      index: i,
      prompt: `每行每列填入 1～${size} 不重複，並符合粗框運算目標`,
      answerText: solSummary,
      visual: { kind: 'kenken', size, cages, solution },
    });
  }
  return list;
}

export const KENKEN_PUZZLE_SPEC: ToolSpec = {
  code: 'KK',
  id: 'kenken-puzzle',
  title: '算術方陣謎題 [日本]',
  defaultSheetTitle: '日本算術方陣謎題（KenKen）練習卷',
  modes: [
    { value: 'M1', label: '加減謎題（＋ / －）' },
    { value: 'M2', label: '加減乘綜合謎題（＋ / － / ×）' },
  ],
  levels: [
    { value: 'L1', label: '入門（3×3 方陣）' },
    { value: 'L2', label: '標準（4×4 方陣）' },
    { value: 'L3', label: '進階（4×4 挑戰）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L1',
  defaultCount: 20,
  preferredCols: 4,
  generate: generateKenKenProblems,
};
