import { describe, expect, it } from 'vitest';
import { computeBalancedPageGaps } from '../layoutMetrics';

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
});
