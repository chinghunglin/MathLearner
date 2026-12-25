import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function sampleBondProblem(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  const maxWhole = level === 'L1' ? 10 : level === 'L2' ? 20 : 100;
  const minWhole = level === 'L1' ? 4 : level === 'L2' ? 10 : 25;
  const whole = randomInt(rng, minWhole, maxWhole);
  const left = randomInt(rng, 1, whole - 1);
  const right = whole - left;
  const missing: 'whole' | 'left' | 'right' =
    mode === 'M1' ? 'whole' : mode === 'M2' ? (rng() < 0.5 ? 'left' : 'right') : (['whole', 'left', 'right'] as const)[randomInt(rng, 0, 2)];

  const ans = missing === 'whole' ? whole : missing === 'left' ? left : right;
  const prompt =
    missing === 'whole'
      ? `部分 ${left} 與 ${right} → 整體 = ?`
      : missing === 'left'
        ? `整體 ${whole}，已知部分 ${right} → 另一部分 = ?`
        : `整體 ${whole}，已知部分 ${left} → 另一部分 = ?`;

  return {
    index,
    prompt,
    answerText: String(ans),
    visual: { kind: 'number-bonds', whole, left, right, missing },
  };
}

function generateBondProblems(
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
      const candidate = sampleBondProblem(rng, mode, level, i);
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

export const NUMBER_BONDS_SPEC: ToolSpec = {
  code: 'NB',
  id: 'number-bonds',
  title: '數字鍵結 [新加坡]',
  defaultSheetTitle: '新加坡數字鍵結（Number Bonds）練習卷',
  modes: [
    { value: 'M1', label: '求整體（加法合成）' },
    { value: 'M2', label: '求部分（減法分解）' },
    { value: 'M3', label: '整體與部分混合' },
  ],
  levels: [
    { value: 'L1', label: '基礎（10以內）' },
    { value: 'L2', label: '標準（20以內）' },
    { value: 'L3', label: '進階（100以內）' },
  ],
  defaultMode: 'M3',
  defaultLevel: 'L1',
  defaultCount: 12,
  preferredCols: 3,
  generate: generateBondProblems,
};
