import {
  CarryBorrowMode,
  DEFAULT_VERTICAL_CONFIG,
  DigitCount,
  DisplayMode,
  OperationMode,
  WorksheetFontSize,
} from './types';

export type CountMode = 'fill1' | 'fill2' | 'fill3' | 'fill4' | 'fill5' | 'custom';
export type AnswerPreviewMode = 'none' | 'compact' | 'sheet';

export interface VerticalToolPrefs {
  operation: OperationMode;
  digitsA: DigitCount;
  digitsB: DigitCount;
  carryBorrow: CarryBorrowMode;
  displayMode: DisplayMode;
  showGrid: boolean;
  showHeaderFields: boolean;
  title: string;
  fontSize: WorksheetFontSize;
  countMode: CountMode;
  customCountInput: string;
  answerView: AnswerPreviewMode;
  printWithAnswer: boolean;
}

const STORAGE_KEY = 'math-learner-vertical-prefs-v1';

export function getDefaultVerticalPrefs(): VerticalToolPrefs {
  return {
    operation: DEFAULT_VERTICAL_CONFIG.operation,
    digitsA: DEFAULT_VERTICAL_CONFIG.digitsA,
    digitsB: DEFAULT_VERTICAL_CONFIG.digitsB,
    carryBorrow: DEFAULT_VERTICAL_CONFIG.carryBorrow,
    displayMode: DEFAULT_VERTICAL_CONFIG.displayMode,
    showGrid: DEFAULT_VERTICAL_CONFIG.showGrid,
    showHeaderFields: DEFAULT_VERTICAL_CONFIG.showHeaderFields,
    title: '國小數學直式加減練習卷',
    fontSize: 'sm',
    countMode: 'fill1',
    customCountInput: '20',
    answerView: 'sheet',
    printWithAnswer: false,
  };
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && allowed.includes(value as T);
}

function isDigitCount(value: unknown): value is DigitCount {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 7;
}

export function sanitizeVerticalPrefs(raw: unknown): VerticalToolPrefs {
  const defaults = getDefaultVerticalPrefs();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Partial<VerticalToolPrefs>;
  return {
    operation: isOneOf(obj.operation, ['add', 'sub', 'mix'] as const)
      ? obj.operation
      : defaults.operation,
    digitsA: isDigitCount(obj.digitsA) ? obj.digitsA : defaults.digitsA,
    digitsB: isDigitCount(obj.digitsB) ? obj.digitsB : defaults.digitsB,
    carryBorrow: isOneOf(obj.carryBorrow, ['any', 'none', 'required', 'chain'] as const)
      ? obj.carryBorrow
      : defaults.carryBorrow,
    displayMode: isOneOf(obj.displayMode, ['vertical', 'horizontal'] as const)
      ? obj.displayMode
      : defaults.displayMode,
    showGrid: typeof obj.showGrid === 'boolean' ? obj.showGrid : defaults.showGrid,
    showHeaderFields:
      typeof obj.showHeaderFields === 'boolean' ? obj.showHeaderFields : defaults.showHeaderFields,
    title: typeof obj.title === 'string' ? obj.title : defaults.title,
    fontSize: isOneOf(obj.fontSize, ['sm', 'md', 'lg', 'xl'] as const)
      ? obj.fontSize
      : defaults.fontSize,
    countMode: isOneOf(
      obj.countMode,
      ['fill1', 'fill2', 'fill3', 'fill4', 'fill5', 'custom'] as const,
    )
      ? obj.countMode
      : defaults.countMode,
    customCountInput:
      typeof obj.customCountInput === 'string' ? obj.customCountInput : defaults.customCountInput,
    answerView: isOneOf(obj.answerView, ['none', 'compact', 'sheet'] as const)
      ? obj.answerView
      : defaults.answerView,
    printWithAnswer:
      typeof obj.printWithAnswer === 'boolean' ? obj.printWithAnswer : defaults.printWithAnswer,
  };
}

export function loadVerticalPrefs(): VerticalToolPrefs {
  if (typeof window === 'undefined') {
    return getDefaultVerticalPrefs();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeVerticalPrefs(JSON.parse(raw)) : getDefaultVerticalPrefs();
  } catch {
    return getDefaultVerticalPrefs();
  }
}

export function saveVerticalPrefs(prefs: VerticalToolPrefs): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* Ignore storage quota or private-mode errors */
  }
}
