import {
  CarryBorrowMode,
  DecodedWorksheet,
  DigitCount,
  DisplayMode,
  ENGINE_VERSION,
  OperationMode,
  TOOL_CODE_VERTICAL_ADD_SUB,
  VerticalAddSubConfig,
} from './types';

const OP_TO_CHAR: Record<OperationMode, string> = {
  add: 'A',
  sub: 'S',
  mix: 'M',
};

const CHAR_TO_OP: Record<string, OperationMode> = {
  A: 'add',
  S: 'sub',
  M: 'mix',
};

const CB_TO_CHAR: Record<CarryBorrowMode, string> = {
  any: 'A',
  none: 'N',
  required: 'R',
  chain: 'C',
};

const CHAR_TO_CB: Record<string, CarryBorrowMode> = {
  A: 'any',
  N: 'none',
  R: 'required',
  C: 'chain',
};

const DM_TO_CHAR: Record<DisplayMode, string> = {
  vertical: 'V',
  horizontal: 'H',
};

const CHAR_TO_DM: Record<string, DisplayMode> = {
  V: 'vertical',
  H: 'horizontal',
};

const FEATURE_CODE_REGEX = /V1-VA-[ASM][1-7]{2}[ANRC][VH]-\d{2,3}-[0-9A-F]{8}/i;
const ANY_TOOL_CODE_REGEX =
  /V1-(?:VA-[ASM][1-7]{2}[ANRC][VH]|(?:VM|MM|FO|FD|FM|CT|UC|GC|HG|CD|NB|BM|AM|NL|KK|NP|AB|MA|TF|RD|LM|BS|FW|MS|BB|VD)-M[1-4]L(?:1[0-2]|[1-9]))-\d{2,3}-[0-9A-F]{8}/i;

function isValidDigitCount(value: number): value is DigitCount {
  return Number.isInteger(value) && value >= 1 && value <= 7;
}

export function derivePageSeed(baseSeed: number, pageIndex: number): number {
  if (pageIndex <= 0) {
    return baseSeed >>> 0;
  }
  return ((baseSeed >>> 0) + Math.imul(pageIndex, 0x9e3779b1)) >>> 0;
}

function isValidProblemCount(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 500;
}

export function encodeVerticalConfig(config: VerticalAddSubConfig): string {
  const op = OP_TO_CHAR[config.operation];
  const cb = CB_TO_CHAR[config.carryBorrow];
  const dm = DM_TO_CHAR[config.displayMode];
  const countStr = String(config.count).padStart(2, '0');
  const seedHex = (config.seed >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `${ENGINE_VERSION}-${TOOL_CODE_VERTICAL_ADD_SUB}-${op}${config.digitsA}${config.digitsB}${cb}${dm}-${countStr}-${seedHex}`;
}

export function extractFeatureCode(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return null;
  }
  const match = trimmed.toUpperCase().match(ANY_TOOL_CODE_REGEX);
  return match ? match[0] : null;
}

export function decodeVerticalCode(rawInput: string): DecodedWorksheet | null {
  const trimmed = rawInput.trim().toUpperCase();
  const match = trimmed.match(FEATURE_CODE_REGEX);
  const featureCode = match ? match[0] : null;
  if (!featureCode) {
    return null;
  }
  const parts = featureCode.split('-');
  if (parts.length !== 5) {
    return null;
  }
  const [version, toolCode, spec, countStr, seedHex] = parts;
  const operation = CHAR_TO_OP[spec[0]];
  const digitsA = Number(spec[1]);
  const digitsB = Number(spec[2]);
  const carryBorrow = CHAR_TO_CB[spec[3]];
  const displayMode = CHAR_TO_DM[spec[4]];
  const count = Number(countStr);
  const seed = Number.parseInt(seedHex, 16) >>> 0;

  if (!operation || !carryBorrow || !displayMode) {
    return null;
  }
  if (!isValidDigitCount(digitsA) || !isValidDigitCount(digitsB) || !isValidProblemCount(count)) {
    return null;
  }

  return {
    version,
    toolCode,
    featureCode,
    config: {
      operation,
      digitsA,
      digitsB,
      carryBorrow,
      count,
      displayMode,
      showGrid: true,
      showHeaderFields: true,
      seed,
    },
  };
}

export function buildAnswerUrl(baseUrl: string, featureCode: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  return `${normalizedBase}/#/ans?c=${encodeURIComponent(featureCode)}`;
}
