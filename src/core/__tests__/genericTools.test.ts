import { describe, expect, it } from 'vitest';
import { MATH_TOOLS_CATALOG } from '../../data/toolsCatalog';
import { getToolTutorialById } from '../../data/toolTutorials';
import { extractFeatureCode } from '../codec';
import {
  decodeGenericCode,
  encodeGenericConfig,
  GENERIC_TOOL_SPECS,
  getToolSpecByCode,
} from '../tools/registry';

describe('generic math tools registry and deterministic engines', () => {
  it('encodes, extracts, decodes, and deterministically regenerates all 26 generic tools', () => {
    expect(GENERIC_TOOL_SPECS).toHaveLength(26);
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

  it('supports 12-kyu to 1-kyu abacus and mental arithmetic with non-negative running totals', () => {
    for (const code of ['AB', 'MA'] as const) {
      const spec = getToolSpecByCode(code);
      expect(spec.levels).toHaveLength(12);
      expect(spec.levels[0].value).toBe('L12');
      expect(spec.levels[11].value).toBe('L1');

      for (const level of ['L12', 'L6', 'L1']) {
        const featureCode = encodeGenericConfig({
          code,
          mode: 'M1',
          level,
          count: 10,
          seed: 0x1234abcd,
        });
        expect(extractFeatureCode(featureCode)).toBe(featureCode);
        const decoded = decodeGenericCode(featureCode);
        expect(decoded?.config.level).toBe(level);

        const problems = spec.generate('M1', level, 10, 0x1234abcd);
        expect(problems).toHaveLength(10);
        for (const p of problems) {
          expect(p.visual.kind).toBe('abacus-column');
          if (p.visual.kind === 'abacus-column') {
            let running = 0;
            for (const n of p.visual.numbers) {
              running += n;
              expect(running).toBeGreaterThanOrEqual(0);
            }
            expect(running).toBe(p.visual.answer);
          }
        }
      }
    }
  });

  it('provides step-by-step tutorial data for every tool in the catalog', () => {
    for (const tool of MATH_TOOLS_CATALOG) {
      const tutorial = getToolTutorialById(tool.id);
      expect(tutorial).not.toBeNull();
      expect(tutorial?.steps.length ?? 0).toBeGreaterThanOrEqual(3);
    }
  });

  it('validates Magic Square line sums and Rechendreieck edge sums', () => {
    const msSpec = getToolSpecByCode('MS');
    const msProblems = msSpec.generate('M2', 'L2', 3, 0x20261231);
    for (const p of msProblems) {
      if (p.visual.kind === 'magic-square') {
        const { grid, magicSum } = p.visual;
        for (let i = 0; i < 3; i += 1) {
          expect(grid[i][0] + grid[i][1] + grid[i][2]).toBe(magicSum);
          expect(grid[0][i] + grid[1][i] + grid[2][i]).toBe(magicSum);
        }
        expect(grid[0][0] + grid[1][1] + grid[2][2]).toBe(magicSum);
        expect(grid[0][2] + grid[1][1] + grid[2][0]).toBe(magicSum);
      }
    }

    const rdSpec = getToolSpecByCode('RD');
    const rdProblems = rdSpec.generate('M3', 'L2', 3, 0x20261231);
    for (const p of rdProblems) {
      if (p.visual.kind === 'rechendreieck') {
        const [a, b, c] = p.visual.inner;
        expect(p.visual.edges).toEqual([a + b, a + c, b + c]);
      }
    }
  });
});
