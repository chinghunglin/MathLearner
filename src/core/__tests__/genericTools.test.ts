import { describe, expect, it } from 'vitest';
import { extractFeatureCode } from '../codec';
import {
  decodeGenericCode,
  encodeGenericConfig,
  GENERIC_TOOL_SPECS,
  getToolSpecByCode,
} from '../tools/registry';

describe('generic math tools registry and deterministic engines', () => {
  it('encodes, extracts, decodes, and deterministically regenerates all 16 generic tools', () => {
    expect(GENERIC_TOOL_SPECS).toHaveLength(16);
    for (const spec of GENERIC_TOOL_SPECS) {
      const config = {
        code: spec.code,
        mode: spec.defaultMode,
        level: spec.defaultLevel,
        count: 6,
        seed: 0x2026cafe,
      };
      const code = encodeGenericConfig(config);
      expect(code.length).toBeLessThanOrEqual(24);
      expect(extractFeatureCode(`https://example.com/#/ans?c=${code}`)).toBe(code);

      const decoded = decodeGenericCode(code);
      expect(decoded).not.toBeNull();
      expect(decoded?.spec.id).toBe(spec.id);

      const run1 = spec.generate(config.mode, config.level, config.count, config.seed);
      const run2 = spec.generate(config.mode, config.level, config.count, config.seed);
      expect(run1).toEqual(run2);
      expect(run1).toHaveLength(6);
      for (const p of run1) {
        expect(p.answerText.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('produces valid KenKen latin squares and valid Number Pyramid sums', () => {
    const kkSpec = getToolSpecByCode('KK');
    const kkList = kkSpec.generate('M2', 'L2', 2, 0x11223344);
    for (const p of kkList) {
      if (p.visual.kind === 'kenken') {
        const { size, solution } = p.visual;
        for (let r = 0; r < size; r += 1) {
          expect(new Set(solution[r]).size).toBe(size);
        }
        for (let c = 0; c < size; c += 1) {
          expect(new Set(solution.map((row) => row[c])).size).toBe(size);
        }
      }
    }

    const npSpec = getToolSpecByCode('NP');
    const npList = npSpec.generate('M2', 'L2', 3, 0x55667788);
    for (const p of npList) {
      if (p.visual.kind === 'number-pyramid') {
        const { rows } = p.visual;
        for (let r = 0; r < rows.length - 1; r += 1) {
          for (let c = 0; c < rows[r].length; c += 1) {
            expect(rows[r][c]).toBe(rows[r + 1][c] + rows[r + 1][c + 1]);
          }
        }
      }
    }
  });

  it('rejects unsupported mode or tool codes', () => {
    expect(decodeGenericCode('V1-ZZ-M1L1-10-12345678')).toBeNull();
    expect(decodeGenericCode('V1-CT-M4L1-10-12345678')).toBeNull();
  });
});
