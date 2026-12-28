import { describe, expect, it } from 'vitest';
import { getDefaultVerticalPrefs, sanitizeVerticalPrefs } from '../verticalPrefs';

describe('vertical tool prefs sanitization', () => {
  it('preserves valid user preferences', () => {
    const prefs = sanitizeVerticalPrefs({
      operation: 'sub',
      digitsA: 3,
      digitsB: 2,
      carryBorrow: 'chain',
      displayMode: 'horizontal',
      showGrid: false,
      showHeaderFields: false,
      title: '三年級練習',
      fontSize: 'lg',
      countMode: 'fill2',
      customCountInput: '36',
      answerView: 'compact',
      printWithAnswer: true,
    });

    expect(prefs.operation).toBe('sub');
    expect(prefs.digitsA).toBe(3);
    expect(prefs.digitsB).toBe(2);
    expect(prefs.carryBorrow).toBe('chain');
    expect(prefs.fontSize).toBe('lg');
    expect(prefs.countMode).toBe('fill2');
    expect(prefs.printWithAnswer).toBe(true);

    const sevenDigitPrefs = sanitizeVerticalPrefs({ digitsA: 7, digitsB: 5 });
    expect(sevenDigitPrefs.digitsA).toBe(7);
    expect(sevenDigitPrefs.digitsB).toBe(5);
  });

  it('falls back to defaults for malformed fields', () => {
    const defaults = getDefaultVerticalPrefs();
    const prefs = sanitizeVerticalPrefs({
      operation: 'invalid',
      digitsA: 9,
      fontSize: 'huge',
      countMode: 'fill99',
    });

    expect(prefs.operation).toBe(defaults.operation);
    expect(prefs.digitsA).toBe(defaults.digitsA);
    expect(prefs.fontSize).toBe(defaults.fontSize);
    expect(prefs.countMode).toBe(defaults.countMode);
  });
});
