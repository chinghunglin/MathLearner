import { MATH_TOOLS_CATALOG, MathToolItem } from '../data/toolsCatalog';

export interface DailyMathCombo {
  standardTool: MathToolItem;
  internationalTool: MathToolItem;
}

const GRADE_STORAGE_KEY = 'math-learner-selected-grade-v1';

function isToolForGrade(tool: MathToolItem, grade: number): boolean {
  return tool.ready && grade >= tool.minGrade && grade <= tool.maxGrade;
}

function isInternationalTool(tool: MathToolItem): boolean {
  return tool.category === '各國特色教具';
}

function pickRandomItem(items: MathToolItem[], excludeId?: string): MathToolItem {
  const candidates =
    excludeId && items.length > 1 ? items.filter((item) => item.id !== excludeId) : items;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx] ?? items[0];
}

export function pickDailyMathCombo(
  grade: number,
  previous?: { standardId?: string; internationalId?: string },
): DailyMathCombo {
  const safeGrade = Math.min(6, Math.max(1, Math.round(grade)));
  const standardPool = MATH_TOOLS_CATALOG.filter(
    (tool) => !isInternationalTool(tool) && isToolForGrade(tool, safeGrade),
  );
  const internationalPool = MATH_TOOLS_CATALOG.filter(
    (tool) => isInternationalTool(tool) && isToolForGrade(tool, safeGrade),
  );

  const fallbackStandard = MATH_TOOLS_CATALOG.filter((tool) => !isInternationalTool(tool));
  const fallbackInternational = MATH_TOOLS_CATALOG.filter(isInternationalTool);

  return {
    standardTool: pickRandomItem(
      standardPool.length > 0 ? standardPool : fallbackStandard,
      previous?.standardId,
    ),
    internationalTool: pickRandomItem(
      internationalPool.length > 0 ? internationalPool : fallbackInternational,
      previous?.internationalId,
    ),
  };
}

export function loadSavedGrade(): number {
  if (typeof window === 'undefined') {
    return 2;
  }
  try {
    const parsed = Number(window.localStorage.getItem(GRADE_STORAGE_KEY));
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= 6 ? parsed : 2;
  } catch {
    return 2;
  }
}

export function saveSelectedGrade(grade: number): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(GRADE_STORAGE_KEY, String(grade));
  } catch {
    /* Ignore storage errors */
  }
}
