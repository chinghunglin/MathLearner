import { createMulberry32, randomInt, RngFn } from '../prng';
import { GenericMathProblem, ToolSpec } from './toolTypes';

const MAX_RETRIES = 120;

function formatClock(hours: number, minutes: number): string {
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

function sampleClockProblem(rng: RngFn, mode: string, level: string, index: number): GenericMathProblem {
  if (mode === 'M1') {
    const hours = randomInt(rng, 1, 12);
    const step = level === 'L1' ? 30 : level === 'L2' ? 5 : 1;
    const minutes = randomInt(rng, 0, Math.floor(59 / step)) * step;
    return {
      index,
      prompt: '鐘面現在是幾點幾分？',
      answerText: `${hours} 時 ${String(minutes).padStart(2, '0')} 分`,
      visual: { kind: 'clock', hours, minutes },
    };
  }

  if (mode === 'M2') {
    const startH = randomInt(rng, 7, 16);
    const startM = randomInt(rng, 0, 11) * 5;
    const deltaMin =
      level === 'L1'
        ? randomInt(rng, 1, 6) * 10
        : level === 'L2'
          ? randomInt(rng, 3, 18) * 5
          : randomInt(rng, 25, 165);
    const totalMin = startH * 60 + startM + deltaMin;
    const endH = Math.floor(totalMin / 60) % 24;
    const endM = totalMin % 60;
    return {
      index,
      prompt: `從 ${formatClock(startH, startM)} 經過 ${deltaMin} 分鐘後是幾點幾分？`,
      answerText: formatClock(endH, endM),
      visual: { kind: 'text' },
    };
  }

  /* M3: Time unit conversions */
  const pick = randomInt(rng, 0, 2);
  if (pick === 0) {
    const hours = randomInt(rng, 1, level === 'L1' ? 4 : 9);
    const mins = randomInt(rng, 5, 55);
    return {
      index,
      prompt: `${hours} 小時 ${mins} 分鐘 = （    ）分鐘`,
      answerText: `${hours * 60 + mins} 分鐘`,
      visual: { kind: 'text' },
    };
  }
  if (pick === 1) {
    const mins = randomInt(rng, 1, level === 'L1' ? 5 : 12);
    const secs = randomInt(rng, 5, 55);
    return {
      index,
      prompt: `${mins} 分鐘 ${secs} 秒 = （    ）秒`,
      answerText: `${mins * 60 + secs} 秒`,
      visual: { kind: 'text' },
    };
  }
  const totalMins = randomInt(rng, 70, level === 'L1' ? 180 : 350);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return {
    index,
    prompt: `${totalMins} 分鐘 = （  ）小時（  ）分鐘`,
    answerText: `${h} 小時 ${m} 分鐘`,
    visual: { kind: 'text' },
  };
}

function generateClockProblems(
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
      const candidate = sampleClockProblem(rng, mode, level, i);
      const key =
        candidate.visual.kind === 'clock'
          ? `clock:${candidate.visual.hours}:${candidate.visual.minutes}`
          : candidate.prompt;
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

export const CLOCK_TIME_SPEC: ToolSpec = {
  code: 'CT',
  id: 'clock-time',
  title: '時鐘與時間計算',
  defaultSheetTitle: '國小數學時鐘與時間練習卷',
  modes: [
    { value: 'M1', label: '認識鐘面讀時' },
    { value: 'M2', label: '經過時間計算' },
    { value: 'M3', label: '時分秒單位換算' },
  ],
  levels: [
    { value: 'L1', label: '基礎（整點/半點・基礎換算）' },
    { value: 'L2', label: '標準（每 5 分鐘）' },
    { value: 'L3', label: '進階（精確到 1 分鐘）' },
  ],
  defaultMode: 'M1',
  defaultLevel: 'L2',
  defaultCount: 12,
  preferredCols: 3,
  generate: generateClockProblems,
};
