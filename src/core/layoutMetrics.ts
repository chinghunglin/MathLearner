import { DisplayMode, VerticalProblem } from './types';

export const A4_PRINTABLE_WIDTH_PX = 720;
const A4_PRINTABLE_HEIGHT_PX = 1060;
const FIRST_PAGE_HEADER_PX = 82;
const CONTINUATION_HEADER_PX = 34;
const ROW_GAP_PX = 6;

export interface PageCapacityMetrics {
  cols: number;
  rowsFirstPage: number;
  rowsContinuationPage: number;
  perFirstPage: number;
  perContinuationPage: number;
  cardWidthPx: number;
  cardHeightPx: number;
}

export interface BalancedGapInput {
  pageItemCount: number;
  cols: number;
  itemWidthPx: number;
  itemHeightPx: number;
  availableWidthPx: number;
  availableHeightPx: number;
  minColGapPx: number;
  minRowGapPx?: number;
  maxRowGapPx?: number;
}

export interface BalancedGaps {
  actualCols: number;
  actualRows: number;
  colGapPx: number;
  rowGapPx: number;
}

export function computeBalancedPageGaps(input: BalancedGapInput): BalancedGaps {
  const safeCount = Math.max(1, input.pageItemCount);
  const actualCols = Math.max(1, Math.min(input.cols, safeCount));
  const actualRows = Math.max(1, Math.ceil(safeCount / actualCols));
  const minRowGap = input.minRowGapPx ?? 6;
  const maxRowGap = input.maxRowGapPx ?? 96;

  const freeWidth = Math.max(0, input.availableWidthPx - actualCols * input.itemWidthPx);
  const colGapPx =
    actualCols > 1
      ? Math.max(input.minColGapPx, Math.floor(freeWidth / (actualCols - 1)))
      : 0;

  const freeHeight = Math.max(0, input.availableHeightPx - actualRows * input.itemHeightPx);
  const rawRowGap = actualRows > 1 ? Math.floor(freeHeight / (actualRows - 1)) : minRowGap;
  const rowGapPx = Math.min(maxRowGap, Math.max(minRowGap, rawRowGap));

  return { actualCols, actualRows, colGapPx, rowGapPx };
}

export function computeDigitCellPx(fontSizePx: number): number {
  return Math.max(16, Math.round(fontSizePx * 1.48));
}

export function computePageCapacity(
  maxDigits: number,
  fontSizePx: number,
  displayMode: DisplayMode,
  colGapPx = 6,
): PageCapacityMetrics {
  const cellPx = computeDigitCellPx(fontSizePx);
  const indexFontPx = Math.max(10, Math.round(fontSizePx * 0.65));
  const indexColPx = Math.max(20, Math.round(indexFontPx * 2.1));
  const estimatedCardWidth = (maxDigits + 1) * cellPx + indexColPx + 4;
  const cols = Math.max(
    1,
    Math.min(8, Math.floor((A4_PRINTABLE_WIDTH_PX + colGapPx) / (estimatedCardWidth + colGapPx))),
  );

  const extraHorizontalRowPx =
    displayMode === 'horizontal' ? Math.round(fontSizePx * 1.35) + 8 : 0;
  const cardHeightPx = cellPx * 4 + 4 + extraHorizontalRowPx;

  const firstPageAvail = A4_PRINTABLE_HEIGHT_PX - FIRST_PAGE_HEADER_PX;
  const contPageAvail = A4_PRINTABLE_HEIGHT_PX - CONTINUATION_HEADER_PX;
  const rowsFirstPage = Math.max(
    1,
    Math.floor((firstPageAvail + ROW_GAP_PX) / (cardHeightPx + ROW_GAP_PX)),
  );
  const rowsContinuationPage = Math.max(
    1,
    Math.floor((contPageAvail + ROW_GAP_PX) / (cardHeightPx + ROW_GAP_PX)),
  );

  return {
    cols,
    rowsFirstPage,
    rowsContinuationPage,
    perFirstPage: cols * rowsFirstPage,
    perContinuationPage: cols * rowsContinuationPage,
    cardWidthPx: estimatedCardWidth,
    cardHeightPx,
  };
}

export function computeCountForPages(
  metrics: PageCapacityMetrics,
  pages: 1 | 2 | 3 | 4 | 5,
): number {
  const raw = metrics.perFirstPage + (pages - 1) * metrics.perContinuationPage;
  return Math.min(500, Math.max(1, raw));
}

export function paginateProblems(
  problems: VerticalProblem[],
  metrics: PageCapacityMetrics,
): VerticalProblem[][] {
  if (problems.length === 0) {
    return [];
  }
  const pages: VerticalProblem[][] = [];
  pages.push(problems.slice(0, metrics.perFirstPage));
  let offset = metrics.perFirstPage;
  while (offset < problems.length) {
    pages.push(problems.slice(offset, offset + metrics.perContinuationPage));
    offset += metrics.perContinuationPage;
  }
  return pages;
}

export function getGridColsClass(cols: number): string {
  if (cols <= 1) {
    return 'grid-cols-1';
  }
  if (cols === 2) {
    return 'grid-cols-2';
  }
  if (cols === 3) {
    return 'grid-cols-3';
  }
  return 'grid-cols-4';
}
