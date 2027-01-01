import {
  DEFAULT_DIGIT_SPACING_PCT,
  DEFAULT_PRINT_MARGIN_MM,
  digitSpacingPctToEm,
  MAX_PRINT_MARGIN_MM,
  MIN_PRINT_MARGIN_MM,
} from './settings';
import { DisplayMode, VerticalProblem } from './types';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PX_PER_MM = 96 / 25.4;
const PAGE_HEADER_PX = 128;
const BOTTOM_SAFETY_PX = 12;
const ROW_GAP_PX = 6;

export const A4_PRINTABLE_WIDTH_PX = 718;

export interface A4PrintableMetrics {
  marginMm: number;
  widthPx: number;
  heightPx: number;
  bodyHeightPx: number;
}

export function computeA4PrintableMetrics(
  marginMm = DEFAULT_PRINT_MARGIN_MM,
): A4PrintableMetrics {
  const safeMargin = Math.max(MIN_PRINT_MARGIN_MM, Math.min(MAX_PRINT_MARGIN_MM, Math.round(marginMm)));
  const widthPx = Math.floor((A4_WIDTH_MM - 2 * safeMargin) * PX_PER_MM);
  const heightPx = Math.floor((A4_HEIGHT_MM - 2 * safeMargin) * PX_PER_MM);
  const bodyHeightPx = Math.max(300, heightPx - PAGE_HEADER_PX - BOTTOM_SAFETY_PX);
  return { marginMm: safeMargin, widthPx, heightPx, bodyHeightPx };
}

export function splitCountIntoPages(totalCount: number, perPage: number): number[] {
  const safeTotal = Math.max(1, Math.floor(totalCount));
  const safePerPage = Math.max(1, Math.floor(perPage));
  const counts: number[] = [];
  let remaining = safeTotal;
  while (remaining > 0) {
    const chunk = Math.min(safePerPage, remaining);
    counts.push(chunk);
    remaining -= chunk;
  }
  return counts;
}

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
  maxColGapPx?: number;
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
  const rawColGap =
    actualCols > 1
      ? Math.max(input.minColGapPx, Math.floor(freeWidth / (actualCols - 1)))
      : 0;
  const colGapPx =
    input.maxColGapPx !== undefined ? Math.min(input.maxColGapPx, rawColGap) : rawColGap;

  const freeHeight = Math.max(0, input.availableHeightPx - actualRows * input.itemHeightPx);
  const rawRowGap = actualRows > 1 ? Math.floor(freeHeight / (actualRows - 1)) : minRowGap;
  const rowGapPx = Math.min(maxRowGap, Math.max(minRowGap, rawRowGap));

  return { actualCols, actualRows, colGapPx, rowGapPx };
}

export function computeDigitCellPx(
  fontSizePx: number,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
): number {
  const deltaEm = digitSpacingPctToEm(digitSpacingPct) - 0.12;
  const factor = Math.max(1.2, 1.48 + deltaEm * 1.1);
  return Math.max(16, Math.round(fontSizePx * factor));
}

export function computePageCapacity(
  maxDigits: number,
  fontSizePx: number,
  displayMode: DisplayMode,
  colGapPx = 6,
  printMarginMm = DEFAULT_PRINT_MARGIN_MM,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
): PageCapacityMetrics {
  const area = computeA4PrintableMetrics(printMarginMm);
  const cellPx = computeDigitCellPx(fontSizePx, digitSpacingPct);
  const indexFontPx = Math.max(10, Math.round(fontSizePx * 0.65));
  const indexColPx = Math.max(20, Math.round(indexFontPx * 2.1));
  const estimatedCardWidth = (maxDigits + 1) * cellPx + indexColPx + 4;
  const cols = Math.max(
    1,
    Math.min(8, Math.floor((area.widthPx + colGapPx) / (estimatedCardWidth + colGapPx))),
  );

  const extraHorizontalRowPx =
    displayMode === 'horizontal' ? Math.round(fontSizePx * 1.35) + 8 : 0;
  const cardHeightPx = cellPx * 4 + 4 + extraHorizontalRowPx;

  const rowsPerPage = Math.max(
    1,
    Math.floor((area.bodyHeightPx + ROW_GAP_PX) / (cardHeightPx + ROW_GAP_PX)),
  );

  return {
    cols,
    rowsFirstPage: rowsPerPage,
    rowsContinuationPage: rowsPerPage,
    perFirstPage: cols * rowsPerPage,
    perContinuationPage: cols * rowsPerPage,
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
