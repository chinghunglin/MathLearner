import { describe, expect, it } from 'vitest';
import {
  computeAlignedEquationWidths,
  computeSafeTextCols,
  estimateTextItemWidthPx,
  parseBinaryEquation,
} from '../worksheetTextLayout';

describe('worksheet text layout helpers', () => {
  it('parses standard binary equations and ignores non-equation sentences', () => {
    expect(parseBinaryEquation('7 + 15 =')).toEqual({ left: '7', operator: '+', right: '15' });
    expect(parseBinaryEquation('12.5 - 3.25 =')).toEqual({
      left: '12.5',
      operator: '-',
      right: '3.25',
    });
    expect(parseBinaryEquation('求 12 與 18 的最大公因數：')).toBeNull();
  });

  it('computes widest operand char counts and reserves extra answer width across mixed-digit equations', () => {
    const widths = computeAlignedEquationWidths(['3 + 5 =', '12 + 8 =', '9 + 100 =']);
    expect(widths).toMatchObject({ maxLeftChars: 2, maxRightChars: 3 });
    expect(widths?.answerLineEm ?? 0).toBeGreaterThanOrEqual(2.7);

    const wideAns = computeAlignedEquationWidths(['9000 + 8000 ='], ['17000']);
    expect(wideAns?.answerLineEm ?? 0).toBeGreaterThan(widths?.answerLineEm ?? 0);

    const divWidths = computeAlignedEquationWidths(['24360 ÷ 42 ='], ['580']);
    expect(divWidths?.answerLineEm ?? 0).toBeLessThan(wideAns?.answerLineEm ?? 0);
    expect(computeAlignedEquationWidths(['3 + 5 =', '非算式題目'])).toBeNull();
  });

  it('reduces column count automatically when wide equations or larger fonts exceed available width', () => {
    const aligned = computeAlignedEquationWidths(['9000 - 8000 =', '300 + 400 =']);
    const widthAt18 = estimateTextItemWidthPx('9000 - 8000 =', 18, aligned);
    const widthAt30 = estimateTextItemWidthPx('9000 - 8000 =', 30, aligned);
    expect(widthAt30).toBeGreaterThan(widthAt18);

    const colsAt18 = computeSafeTextCols({
      maxItemWidthPx: widthAt18,
      availableWidthPx: 718,
      colGapPx: 6,
      preferredCols: 4,
    });
    const colsAt30 = computeSafeTextCols({
      maxItemWidthPx: widthAt30,
      availableWidthPx: 718,
      colGapPx: 6,
      preferredCols: 4,
    });
    expect(colsAt18).toBeGreaterThanOrEqual(colsAt30);
    expect(colsAt30 * widthAt30).toBeLessThanOrEqual(718);
  });
});
