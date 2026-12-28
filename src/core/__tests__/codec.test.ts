import { describe, expect, it } from 'vitest';
import {
  buildAnswerUrl,
  decodeVerticalCode,
  derivePageSeed,
  encodeVerticalConfig,
  extractFeatureCode,
} from '../codec';
import { DEFAULT_VERTICAL_CONFIG, VerticalAddSubConfig } from '../types';

describe('worksheet codec', () => {
  it('encodes and decodes config losslessly', () => {
    const config: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      operation: 'sub',
      digitsA: 3,
      digitsB: 2,
      carryBorrow: 'chain',
      count: 24,
      displayMode: 'horizontal',
      seed: 0x0a1b2c3d,
    };

    const code = encodeVerticalConfig(config);
    expect(code).toBe('V1-VA-S32CH-24-0A1B2C3D');
    expect(code.length).toBeLessThanOrEqual(24);

    const decoded = decodeVerticalCode(code);
    expect(decoded).not.toBeNull();
    expect(decoded?.config.operation).toBe('sub');
    expect(decoded?.config.digitsA).toBe(3);
    expect(decoded?.config.digitsB).toBe(2);
    expect(decoded?.config.carryBorrow).toBe('chain');
    expect(decoded?.config.count).toBe(24);
    expect(decoded?.config.displayMode).toBe('horizontal');
    expect(decoded?.config.seed).toBe(0x0a1b2c3d);
  });

  it('extracts feature code from full answer URL and lowercase input', () => {
    const code = 'V1-VA-M22AV-20-8F3A9C12';
    const url = buildAnswerUrl('https://math.example.com/', code);
    expect(extractFeatureCode(url)).toBe(code);
    expect(extractFeatureCode(`  ${code.toLowerCase()}  `)).toBe(code);
  });

  it('supports 3-digit problem counts up to 200 for multi-page worksheets', () => {
    const config: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      count: 108,
      seed: 0x00ff00ff,
    };
    const code = encodeVerticalConfig(config);
    expect(code).toBe('V1-VA-M22AV-108-00FF00FF');
    const decoded = decodeVerticalCode(code);
    expect(decoded?.config.count).toBe(108);
  });

  it('returns null for invalid codes', () => {
    expect(decodeVerticalCode('INVALID-CODE')).toBeNull();
    expect(decodeVerticalCode('V1-VA-X22AV-20-8F3A9C12')).toBeNull();
    expect(decodeVerticalCode('V1-VA-M92AV-20-8F3A9C12')).toBeNull();
  });

  it('supports up to 7-digit vertical add-sub configs and unique page seeds', () => {
    const config: VerticalAddSubConfig = {
      ...DEFAULT_VERTICAL_CONFIG,
      digitsA: 7,
      digitsB: 6,
      count: 12,
      seed: 0x13579bdf,
    };
    const code = encodeVerticalConfig(config);
    expect(code).toBe('V1-VA-M76AV-12-13579BDF');
    const decoded = decodeVerticalCode(code);
    expect(decoded?.config.digitsA).toBe(7);
    expect(decoded?.config.digitsB).toBe(6);

    const p0 = derivePageSeed(config.seed, 0);
    const p1 = derivePageSeed(config.seed, 1);
    const p2 = derivePageSeed(config.seed, 2);
    expect(p0).toBe(config.seed);
    expect(new Set([p0, p1, p2]).size).toBe(3);
  });
});
