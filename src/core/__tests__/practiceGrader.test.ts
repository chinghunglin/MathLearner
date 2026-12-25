import { describe, expect, it } from 'vitest';
import {
  computePracticeScore,
  isGenericAnswerCorrect,
  isNumericAnswerCorrect,
} from '../practiceGrader';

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
});
