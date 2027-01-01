import { ENGINE_VERSION } from '../types';
import { ABACUS_CALC_SPEC, MENTAL_ABACUS_SPEC } from './abacusMental';
import { AREA_MODEL_SPEC } from './areaModel';
import { BAR_MODEL_SPEC } from './barModel';
import { CHERRY_DECOMP_SPEC } from './cherryDecomp';
import { CLOCK_TIME_SPEC } from './clockTime';
import { FACTORS_MULTIPLES_SPEC } from './factorsMultiples';
import { FOUR_OPERATIONS_SPEC } from './fourOperations';
import { FRACTIONS_DECIMALS_SPEC } from './fractionsDecimals';
import { GEOMETRY_CHARTS_SPEC } from './geometryCharts';
import { HUNDRED_GRID_SPEC } from './hundredGrid';
import {
  BALANCE_SCALE_SPEC,
  LATTICE_MUL_SPEC,
  RECHENDREIECK_SPEC,
  TEN_FRAMES_SPEC,
} from './intlVisualToolsA';
import {
  BASE10_BLOCKS_SPEC,
  FRACTION_WALL_SPEC,
  MAGIC_SQUARE_SPEC,
  VEDIC_MATH_SPEC,
} from './intlVisualToolsB';
import { KENKEN_PUZZLE_SPEC } from './kenkenPuzzle';
import { MENTAL_MATH_SPEC } from './mentalMath';
import { NUMBER_BONDS_SPEC } from './numberBonds';
import { NUMBER_LINE_SPEC } from './numberLine';
import { NUMBER_PYRAMID_SPEC } from './numberPyramid';
import { GenericToolCode, GenericWorksheetConfig, ToolSpec } from './toolTypes';
import { UNITS_COINS_SPEC } from './unitsCoins';
import { VERTICAL_MUL_DIV_SPEC } from './verticalMulDiv';

export const GENERIC_TOOL_SPECS: ToolSpec[] = [
  VERTICAL_MUL_DIV_SPEC,
  MENTAL_MATH_SPEC,
  FOUR_OPERATIONS_SPEC,
  FRACTIONS_DECIMALS_SPEC,
  FACTORS_MULTIPLES_SPEC,
  CLOCK_TIME_SPEC,
  UNITS_COINS_SPEC,
  GEOMETRY_CHARTS_SPEC,
  HUNDRED_GRID_SPEC,
  CHERRY_DECOMP_SPEC,
  NUMBER_BONDS_SPEC,
  BAR_MODEL_SPEC,
  AREA_MODEL_SPEC,
  NUMBER_LINE_SPEC,
  KENKEN_PUZZLE_SPEC,
  NUMBER_PYRAMID_SPEC,
  ABACUS_CALC_SPEC,
  MENTAL_ABACUS_SPEC,
  TEN_FRAMES_SPEC,
  RECHENDREIECK_SPEC,
  LATTICE_MUL_SPEC,
  BALANCE_SCALE_SPEC,
  FRACTION_WALL_SPEC,
  MAGIC_SQUARE_SPEC,
  BASE10_BLOCKS_SPEC,
  VEDIC_MATH_SPEC,
];

const SPEC_BY_CODE: Record<GenericToolCode, ToolSpec> = {
  VM: VERTICAL_MUL_DIV_SPEC,
  MM: MENTAL_MATH_SPEC,
  FO: FOUR_OPERATIONS_SPEC,
  FD: FRACTIONS_DECIMALS_SPEC,
  FM: FACTORS_MULTIPLES_SPEC,
  CT: CLOCK_TIME_SPEC,
  UC: UNITS_COINS_SPEC,
  GC: GEOMETRY_CHARTS_SPEC,
  HG: HUNDRED_GRID_SPEC,
  CD: CHERRY_DECOMP_SPEC,
  NB: NUMBER_BONDS_SPEC,
  BM: BAR_MODEL_SPEC,
  AM: AREA_MODEL_SPEC,
  NL: NUMBER_LINE_SPEC,
  KK: KENKEN_PUZZLE_SPEC,
  NP: NUMBER_PYRAMID_SPEC,
  AB: ABACUS_CALC_SPEC,
  MA: MENTAL_ABACUS_SPEC,
  TF: TEN_FRAMES_SPEC,
  RD: RECHENDREIECK_SPEC,
  LM: LATTICE_MUL_SPEC,
  BS: BALANCE_SCALE_SPEC,
  FW: FRACTION_WALL_SPEC,
  MS: MAGIC_SQUARE_SPEC,
  BB: BASE10_BLOCKS_SPEC,
  VD: VEDIC_MATH_SPEC,
};

const SPEC_BY_ID: Record<string, ToolSpec> = Object.fromEntries(
  GENERIC_TOOL_SPECS.map((spec) => [spec.id, spec]),
);

const GENERIC_CODE_REGEX =
  /V1-(VM|MM|FO|FD|FM|CT|UC|GC|HG|CD|NB|BM|AM|NL|KK|NP|AB|MA|TF|RD|LM|BS|FW|MS|BB|VD)-(M[1-4])(L(?:1[0-2]|[1-9]))-(\d{2,3})-([0-9A-F]{8})/i;

export function getToolSpecById(id: string): ToolSpec | null {
  return SPEC_BY_ID[id] ?? null;
}

export function getToolSpecByCode(code: GenericToolCode): ToolSpec {
  return SPEC_BY_CODE[code];
}

export function encodeGenericConfig(config: GenericWorksheetConfig): string {
  const countStr = String(config.count).padStart(2, '0');
  const seedHex = (config.seed >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `${ENGINE_VERSION}-${config.code}-${config.mode}${config.level}-${countStr}-${seedHex}`;
}

export interface DecodedGenericWorksheet {
  featureCode: string;
  spec: ToolSpec;
  config: GenericWorksheetConfig;
}

export function decodeGenericCode(rawInput: string): DecodedGenericWorksheet | null {
  const match = rawInput.trim().toUpperCase().match(GENERIC_CODE_REGEX);
  if (!match) {
    return null;
  }
  const [featureCode, codeStr, mode, level, countStr, seedHex] = match;
  const code = codeStr as GenericToolCode;
  const spec = SPEC_BY_CODE[code];
  const count = Number(countStr);
  const seed = Number.parseInt(seedHex, 16) >>> 0;

  if (!spec || !Number.isInteger(count) || count < 1 || count > 500) {
    return null;
  }
  const hasMode = spec.modes.some((m) => m.value === mode);
  const hasLevel = spec.levels.some((l) => l.value === level);
  if (!hasMode || !hasLevel) {
    return null;
  }

  return {
    featureCode,
    spec,
    config: { code, mode, level, count, seed },
  };
}
