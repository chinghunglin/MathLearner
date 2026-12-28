export const ENGINE_VERSION = 'V1' as const;
export const TOOL_CODE_VERTICAL_ADD_SUB = 'VA' as const;

export type OperationMode = 'add' | 'sub' | 'mix';
export type CarryBorrowMode = 'any' | 'none' | 'required' | 'chain';
export type DisplayMode = 'vertical' | 'horizontal';
export type DigitCount = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type WorksheetFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type WorksheetFontScaleMap = Record<WorksheetFontSize, number>;

export interface VerticalAddSubConfig {
  operation: OperationMode;
  digitsA: DigitCount;
  digitsB: DigitCount;
  carryBorrow: CarryBorrowMode;
  count: number;
  displayMode: DisplayMode;
  showGrid: boolean;
  showHeaderFields: boolean;
  seed: number;
}

export interface VerticalProblem {
  index: number;
  a: number;
  b: number;
  operator: '+' | '-';
  answer: number;
  /* Marks carries (1) or borrows (-1) per decimal column from units (index 0) upward */
  columnMarks: number[];
}

export interface DecodedWorksheet {
  version: string;
  toolCode: string;
  config: VerticalAddSubConfig;
  featureCode: string;
}

export const DEFAULT_VERTICAL_CONFIG: VerticalAddSubConfig = {
  operation: 'mix',
  digitsA: 2,
  digitsB: 2,
  carryBorrow: 'any',
  count: 20,
  displayMode: 'vertical',
  showGrid: true,
  showHeaderFields: true,
  seed: 0x20260101,
};
