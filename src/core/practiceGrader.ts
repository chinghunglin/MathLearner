import { GenericMathProblem } from './tools/toolTypes';

export type GradeMode = 'none' | 'partial' | 'full';

export interface PracticeGradeSummary {
  total: number;
  answered: number;
  correct: number;
  score: number;
  unitLabel?: string;
}

export interface ProblemCellSpec {
  key: string;
  expected: number;
}

export function shouldShowCellGrade(gradeMode: GradeMode, userValue: string): boolean {
  if (gradeMode === 'full') {
    return true;
  }
  if (gradeMode === 'partial') {
    return userValue.trim().length > 0;
  }
  return false;
}

function toHalfWidth(input: string): string {
  return input.replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
  );
}

export function normalizeAnswerText(raw: string): string {
  return toHalfWidth(raw)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/餘/g, '...')
    .replace(/。/g, '.');
}

function extractLeadingNumber(text: string): string | null {
  const match = text.trim().match(/^-?\d+(?:\.\d+)?/);
  return match ? match[0] : null;
}

function normalizeClockAnswer(text: string): string | null {
  const cnMatch = text.match(/^(\d{1,2})時(\d{1,2})分$/);
  if (cnMatch) {
    return `${Number(cnMatch[1])}:${String(Number(cnMatch[2])).padStart(2, '0')}`;
  }
  const colonMatch = text.match(/^(\d{1,2}):(\d{1,2})$/);
  if (colonMatch) {
    return `${Number(colonMatch[1])}:${String(Number(colonMatch[2])).padStart(2, '0')}`;
  }
  return null;
}

export function isNumericAnswerCorrect(userInput: string, expected: number): boolean {
  const normalized = normalizeAnswerText(userInput);
  if (!normalized || !/^-?\d+$/.test(normalized)) {
    return false;
  }
  return Number(normalized) === expected;
}

export function isGenericAnswerCorrect(userInput: string, expectedAnswerText: string): boolean {
  const userNorm = normalizeAnswerText(userInput);
  const expectedNorm = normalizeAnswerText(expectedAnswerText);
  if (!userNorm) {
    return false;
  }
  if (userNorm === expectedNorm) {
    return true;
  }

  /* Support clock format like "3:05" matching "3 時 05 分" */
  const userClock = normalizeClockAnswer(userNorm);
  const expectedClock = normalizeClockAnswer(expectedNorm);
  if (userClock && expectedClock && userClock === expectedClock) {
    return true;
  }

  /* Support numeric answer without unit (e.g. "125" matching "125 公分" or "24 cm²") */
  const expectedWithUnitMatch = expectedAnswerText
    .trim()
    .match(/^(-?\d+(?:\.\d+)?)\s*(?:公分|毫米|公尺|公克|毫升|元|人|分鐘|秒|cm²|cm)$/);
  if (expectedWithUnitMatch && userNorm === expectedWithUnitMatch[1]) {
    return true;
  }

  /* Support pyramid apex number matching "頂層 42（...）" */
  const pyramidMatch = expectedAnswerText.match(/^頂層\s*(\d+)/);
  if (pyramidMatch && userNorm === pyramidMatch[1]) {
    return true;
  }

  /* Support pure numeric equality like "12.5" vs "12.50" */
  const userNum = extractLeadingNumber(userNorm);
  const expNum = extractLeadingNumber(expectedNorm);
  if (
    userNum === userNorm &&
    expNum === expectedNorm &&
    Number(userNum) === Number(expNum)
  ) {
    return true;
  }

  return false;
}

export function computePracticeScore(correct: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.round((correct / total) * 100);
}

export function getProblemCellSpecs(problem: GenericMathProblem): ProblemCellSpec[] {
  const v = problem.visual;
  if (v.kind === 'number-pyramid') {
    const specs: ProblemCellSpec[] = [];
    v.rows.forEach((row, rIdx) => {
      row.forEach((val, cIdx) => {
        if (v.masked[rIdx][cIdx]) {
          specs.push({ key: `${problem.index}:p_${rIdx}_${cIdx}`, expected: val });
        }
      });
    });
    return specs;
  }
  if (v.kind === 'area-model') {
    const specs: ProblemCellSpec[] = [];
    v.cells.forEach((row, rIdx) => {
      row.forEach((val, cIdx) => {
        specs.push({ key: `${problem.index}:am_${rIdx}_${cIdx}`, expected: val });
      });
    });
    specs.push({ key: `${problem.index}:am_sum`, expected: v.answer });
    return specs;
  }
  if (v.kind === 'cherry-decomp') {
    return [
      { key: `${problem.index}:cd_p1`, expected: v.part1 },
      { key: `${problem.index}:cd_p2`, expected: v.part2 },
      { key: `${problem.index}:cd_ans`, expected: v.answer },
    ];
  }
  if (v.kind === 'number-bonds') {
    const expected = v.missing === 'whole' ? v.whole : v.missing === 'left' ? v.left : v.right;
    return [{ key: `${problem.index}:nb_val`, expected }];
  }
  if (v.kind === 'kenken') {
    const specs: ProblemCellSpec[] = [];
    v.solution.forEach((row, rIdx) => {
      row.forEach((val, cIdx) => {
        specs.push({ key: `${problem.index}:kk_${rIdx}_${cIdx}`, expected: val });
      });
    });
    return specs;
  }
  if (v.kind === 'hundred-grid') {
    const specs: ProblemCellSpec[] = [];
    v.grid.forEach((row, rIdx) => {
      row.forEach((val, cIdx) => {
        specs.push({ key: `${problem.index}:hg_${rIdx}_${cIdx}`, expected: val });
      });
    });
    return specs;
  }
  if (v.kind === 'magic-square') {
    const specs: ProblemCellSpec[] = [];
    v.grid.forEach((row, rIdx) => {
      row.forEach((val, cIdx) => {
        if (v.masked[rIdx][cIdx]) {
          specs.push({ key: `${problem.index}:ms_${rIdx}_${cIdx}`, expected: val });
        }
      });
    });
    return specs;
  }
  return [];
}
