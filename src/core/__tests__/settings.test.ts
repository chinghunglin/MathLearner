import { describe, expect, it } from 'vitest';
import { isValidColGapPx, validateWorksheetFontScale } from '../settings';

describe('worksheet font scale validation', () => {
  it('accepts strictly increasing integers within 8..100', () => {
    expect(validateWorksheetFontScale({ sm: 8, md: 20, lg: 40, xl: 100 }).valid).toBe(true);
    expect(validateWorksheetFontScale({ sm: 18, md: 24, lg: 30, xl: 40 }).valid).toBe(true);
  });

  it('rejects values outside 8..100 or non-integers', () => {
    expect(validateWorksheetFontScale({ sm: 7, md: 20, lg: 30, xl: 40 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 18, md: 24, lg: 30, xl: 101 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 18.5, md: 24, lg: 30, xl: 40 }).valid).toBe(false);
  });

  it('rejects equal or decreasing adjacent levels', () => {
    expect(validateWorksheetFontScale({ sm: 20, md: 20, lg: 30, xl: 40 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 20, md: 25, lg: 24, xl: 40 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 20, md: 25, lg: 30, xl: 30 }).valid).toBe(false);
  });

  it('validates column gap range 0..60 integers', () => {
    expect(isValidColGapPx(0)).toBe(true);
    expect(isValidColGapPx(6)).toBe(true);
    expect(isValidColGapPx(60)).toBe(true);
    expect(isValidColGapPx(-1)).toBe(false);
    expect(isValidColGapPx(61)).toBe(false);
    expect(isValidColGapPx(12.5)).toBe(false);
  });
});
