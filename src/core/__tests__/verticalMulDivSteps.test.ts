import { describe, expect, it } from 'vitest';
import { computeLongDivisionSteps, computeVerticalMulSteps } from '../verticalMulDivSteps';

describe('vertical mul/div step computation', () => {
  it('computes carries for single-digit multiplier and partial products for multi-digit multiplier', () => {
    const single = computeVerticalMulSteps(348, 7, 4);
    expect(single.hasMultiplePartials).toBe(false);
    /* 8*7=56 (carry 5 to tens col 2), 4*7+5=33 (carry 3 to hundreds col 1), 3*7+3=24 (carry 2 to col 0) */
    expect(single.singleDigitCarries).toEqual(['2', '3', '5', '']);

    const multi = computeVerticalMulSteps(24, 36, 4);
    expect(multi.hasMultiplePartials).toBe(true);
    expect(multi.partials).toEqual([
      { value: 144, shift: 0 },
      { value: 72, shift: 1 },
    ]);
  });

  it('computes standard long division steps with exact column alignment and remainder', () => {
    const div = computeLongDivisionSteps(74, 3);
    expect(div.quotientCols).toEqual(['2', '4']);
    expect(div.steps).toHaveLength(2);
    expect(div.steps[0]).toMatchObject({
      endCol: 0,
      workingValue: 7,
      subtractValue: 6,
      remainderAfter: 1,
      showWorkingRow: false,
    });
    expect(div.steps[1]).toMatchObject({
      endCol: 1,
      workingValue: 14,
      subtractValue: 12,
      remainderAfter: 2,
      showWorkingRow: true,
    });
    expect(div.finalRemainder).toBe(2);
  });

  it('handles leading dividend digit smaller than divisor cleanly', () => {
    const div = computeLongDivisionSteps(135, 5);
    expect(div.quotientCols).toEqual(['', '2', '7']);
    expect(div.steps).toHaveLength(2);
    expect(div.steps[0].endCol).toBe(1);
    expect(div.steps[0].subtractValue).toBe(10);
    expect(div.steps[1].workingValue).toBe(35);
    expect(div.finalRemainder).toBe(0);
  });
});
