import { describe, expect, it } from 'vitest';
import {
  computePracticeScore,
  getProblemCellSpecs,
  isGenericAnswerCorrect,
  isNumericAnswerCorrect,
  shouldShowCellGrade,
} from '../practiceGrader';
import { getToolSpecByCode } from '../tools/registry';

describe('practice answer grader', () => {
  it('grades vertical numeric answers including full-width digits', () => {
    expect(isNumericAnswerCorrect('132', 132)).toBe(true);
    expect(isNumericAnswerCorrect(' １３２ ', 132)).toBe(true);
    expect(isNumericAnswerCorrect('131', 132)).toBe(false);
    expect(isNumericAnswerCorrect('', 132)).toBe(false);
  });

  it('grades generic answers with unit omission, clock format, remainder, and pyramid apex', () => {
    expect(isGenericAnswerCorrect('125', '125 公分')).toBe(true);
    expect(isGenericAnswerCorrect('24', '24 cm²')).toBe(true);
    expect(isGenericAnswerCorrect('3:05', '3 時 05 分')).toBe(true);
    expect(isGenericAnswerCorrect('3:5', '3 時 05 分')).toBe(true);
    expect(isGenericAnswerCorrect('12餘3', '12 ... 3')).toBe(true);
    expect(isGenericAnswerCorrect('42', '頂層 42（全圖：[42]）')).toBe(true);
    expect(isGenericAnswerCorrect('3/4', '3/4')).toBe(true);
    expect(isGenericAnswerCorrect('99', '125 公分')).toBe(false);
  });

  it('computes rounded 100-point score', () => {
    expect(computePracticeScore(19, 20)).toBe(95);
    expect(computePracticeScore(0, 0)).toBe(0);
  });

  it('extracts per-cell specs for multi-step tools like pyramid and area model', () => {
    const pyramid = getToolSpecByCode('NP').generate('M1', 'L1', 1, 0x1234)[0];
    const pyramidCells = getProblemCellSpecs(pyramid);
    /* 3-layer bottom-up pyramid has 1 + 2 = 3 masked cells */
    expect(pyramidCells).toHaveLength(3);

    const area = getToolSpecByCode('AM').generate('M2', 'L2', 1, 0x1234)[0];
    const areaCells = getProblemCellSpecs(area);
    /* 2x2 area model has 4 partial products + 1 sum = 5 cells */
    expect(areaCells).toHaveLength(5);
  });

  it('evaluates partial vs full grading visibility correctly', () => {
    expect(shouldShowCellGrade('none', '12')).toBe(false);
    expect(shouldShowCellGrade('partial', '')).toBe(false);
    expect(shouldShowCellGrade('partial', '   ')).toBe(false);
    expect(shouldShowCellGrade('partial', '12')).toBe(true);
    expect(shouldShowCellGrade('full', '')).toBe(true);
  });
});
