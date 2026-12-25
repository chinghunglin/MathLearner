import { describe, expect, it } from 'vitest';
import { pickDailyMathCombo } from '../dailyRecommendation';

describe('daily math game recommendation', () => {
  it('picks one standard and one international tool matching every grade 1..6', () => {
    for (let grade = 1; grade <= 6; grade += 1) {
      const combo = pickDailyMathCombo(grade);
      expect(combo.standardTool.category).not.toBe('各國特色教具');
      expect(combo.internationalTool.category).toBe('各國特色教具');
      expect(grade).toBeGreaterThanOrEqual(combo.standardTool.minGrade);
      expect(grade).toBeLessThanOrEqual(combo.standardTool.maxGrade);
      expect(grade).toBeGreaterThanOrEqual(combo.internationalTool.minGrade);
      expect(grade).toBeLessThanOrEqual(combo.internationalTool.maxGrade);
    }
  });

  it('avoids repeating previous picks when pool has multiple tools', () => {
    const first = pickDailyMathCombo(3);
    const second = pickDailyMathCombo(3, {
      standardId: first.standardTool.id,
      internationalId: first.internationalTool.id,
    });
    expect(second.standardTool.id).not.toBe(first.standardTool.id);
    expect(second.internationalTool.id).not.toBe(first.internationalTool.id);
  });
});
