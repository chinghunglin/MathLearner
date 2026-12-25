import { describe, expect, it } from 'vitest';
import {
  computeAdditionMarks,
  computeSubtractionMarks,
  generateVerticalProblems,
} from '../verticalAddSub';
import { DEFAULT_VERTICAL_CONFIG, VerticalAddSubConfig } from '../types';

describe('vertical add-sub generator', () => {
  it('produces identical problems for the same seed and config', () => {
    const config: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      seed: 0x12345678,
      count: 20,
    };

    const run1 = generateVerticalProblems(config);
    const run2 = generateVerticalProblems(config);
    expect(run1).toEqual(run2);
    expect(run1).toHaveLength(20);
  });

  it('never generates negative subtraction answers', () => {
    const config: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      operation: 'sub',
      digitsA: 2,
      digitsB: 3,
      count: 30,
      seed: 0xabcdef01,
    };

    const problems = generateVerticalProblems(config);
    for (const p of problems) {
      expect(p.operator).toBe('-');
      expect(p.a).toBeGreaterThanOrEqual(p.b);
      expect(p.answer).toBe(p.a - p.b);
      expect(p.answer).toBeGreaterThanOrEqual(0);
    }
  });

  it('respects no-carry and required-carry constraints', () => {
    const noCarryConfig: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      operation: 'add',
      digitsA: 3,
      digitsB: 3,
      carryBorrow: 'none',
      count: 20,
      seed: 0x11223344,
    };
    const noCarryList = generateVerticalProblems(noCarryConfig);
    for (const p of noCarryList) {
      expect(computeAdditionMarks(p.a, p.b).every((m) => m === 0)).toBe(true);
    }

    const reqBorrowConfig: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      operation: 'sub',
      digitsA: 3,
      digitsB: 2,
      carryBorrow: 'required',
      count: 20,
      seed: 0x55667788,
    };
    const reqBorrowList = generateVerticalProblems(reqBorrowConfig);
    for (const p of reqBorrowList) {
      expect(computeSubtractionMarks(p.a, p.b).some((m) => m !== 0)).toBe(true);
    }
  });

  it('avoids duplicate problems when combination space is sufficient', () => {
    const config: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      operation: 'mix',
      digitsA: 3,
      digitsB: 3,
      count: 24,
      seed: 0x99887766,
    };
    const problems = generateVerticalProblems(config);
    const keys = new Set(problems.map((p) => `${p.operator}:${p.a}:${p.b}`));
    expect(keys.size).toBe(24);
  });
});
