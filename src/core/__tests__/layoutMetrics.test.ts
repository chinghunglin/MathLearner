import { describe, expect, it } from 'vitest';
import {
  computeA4PrintableMetrics,
  computeBalancedPageGaps,
  splitCountIntoPages,
} from '../layoutMetrics';

describe('balanced page gap calculator', () => {
  it('distributes remaining horizontal and vertical space evenly across rows and columns', () => {
    const gaps = computeBalancedPageGaps({
      pageItemCount: 18,
      cols: 3,
      itemWidthPx: 180,
      itemHeightPx: 140,
      availableWidthPx: 720,
      availableHeightPx: 960,
      minColGapPx: 6,
      minRowGapPx: 6,
    });

    expect(gaps.actualCols).toBe(3);
    expect(gaps.actualRows).toBe(6);
    /* (720 - 540) / 2 = 90 */
    expect(gaps.colGapPx).toBe(90);
    /* (960 - 840) / 5 = 24 */
    expect(gaps.rowGapPx).toBe(24);
  });

  it('clamps row gap to maxRowGapPx when very few problems are requested', () => {
    const gaps = computeBalancedPageGaps({
      pageItemCount: 4,
      cols: 2,
      itemWidthPx: 200,
      itemHeightPx: 120,
      availableWidthPx: 720,
      availableHeightPx: 960,
      minColGapPx: 6,
      maxRowGapPx: 80,
    });

    expect(gaps.actualCols).toBe(2);
    expect(gaps.actualRows).toBe(2);
    expect(gaps.rowGapPx).toBe(80);
  });

  it('computes A4 printable dimensions from margin and splits total count into pages', () => {
    const margin10 = computeA4PrintableMetrics(10);
    const margin20 = computeA4PrintableMetrics(20);
    expect(margin10.widthPx).toBeGreaterThan(margin20.widthPx);
    expect(margin10.bodyHeightPx).toBeGreaterThan(margin20.bodyHeightPx);

    expect(splitCountIntoPages(50, 20)).toEqual([20, 20, 10]);
    expect(splitCountIntoPages(20, 20)).toEqual([20]);
  });
});
