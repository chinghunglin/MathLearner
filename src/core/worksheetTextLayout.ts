import { DEFAULT_DIGIT_SPACING_PCT, digitSpacingPctToEm } from './settings';

export interface ParsedBinaryEquation {
  left: string;
  operator: string;
  right: string;
}

export interface AlignedEquationWidths {
  maxLeftChars: number;
  maxRightChars: number;
  answerLineEm: number;
}

export interface SafeTextColsInput {
  maxItemWidthPx: number;
  availableWidthPx: number;
  colGapPx: number;
  preferredCols: number;
}

const BINARY_EQ_REGEX = /^(\d+(?:\.\d+)?)\s*([+\-×÷])\s*(\d+(?:\.\d+)?)\s*=$/;

export function parseBinaryEquation(prompt: string): ParsedBinaryEquation | null {
  const match = prompt.trim().match(BINARY_EQ_REGEX);
  if (!match) {
    return null;
  }
  return {
    left: match[1],
    operator: match[2],
    right: match[3],
  };
}

export function computeAlignedEquationWidths(
  prompts: string[],
  answerTexts?: string[],
): AlignedEquationWidths | null {
  if (prompts.length === 0) {
    return null;
  }
  let maxLeftChars = 0;
  let maxRightChars = 0;
  let canCarryExpand = false;

  for (const prompt of prompts) {
    const parsed = parseBinaryEquation(prompt);
    if (!parsed) {
      return null;
    }
    maxLeftChars = Math.max(maxLeftChars, parsed.left.length);
    maxRightChars = Math.max(maxRightChars, parsed.right.length);
    if (parsed.operator === '+' || parsed.operator === '×') {
      canCarryExpand = true;
    }
  }

  let maxAnswerChars = canCarryExpand ? Math.max(maxLeftChars, maxRightChars) + 1 : 2;
  if (answerTexts && answerTexts.length > 0) {
    for (const ans of answerTexts) {
      maxAnswerChars = Math.max(maxAnswerChars, ans.trim().length);
    }
  } else if (!canCarryExpand) {
    maxAnswerChars = Math.max(maxLeftChars, 2);
  }
  const answerLineEm = Number(Math.max(2.0, maxAnswerChars * 0.62 + 0.3).toFixed(2));
  return { maxLeftChars, maxRightChars, answerLineEm };
}

function isAsciiChar(code: number): boolean {
  return code <= 0x007f;
}

export function estimateStringWidthPx(
  text: string,
  fontSizePx: number,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
): number {
  const extraEm = digitSpacingPctToEm(digitSpacingPct);
  let width = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    width += (isAsciiChar(code) ? 0.6 + extraEm : 1.02 + extraEm * 0.5) * fontSizePx;
  }
  return Math.ceil(width);
}

export function estimateTextItemWidthPx(
  prompt: string,
  fontSizePx: number,
  alignedWidths: AlignedEquationWidths | null,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
): number {
  const indexColPx = Math.max(20, Math.round(fontSizePx * 1.15));
  const hasInlineParens = prompt.includes('（');
  const blankWidthPx = hasInlineParens
    ? 0
    : Math.max(36, Math.round(fontSizePx * (alignedWidths ? alignedWidths.answerLineEm : 2.2)));

  if (alignedWidths) {
    /* Monospace base width plus user-configured letter-spacing em */
    const extraEm = digitSpacingPctToEm(digitSpacingPct);
    const charFactor = 0.55 + extraEm * 0.9;
    const totalChars = alignedWidths.maxLeftChars + alignedWidths.maxRightChars + 2;
    const eqWidthPx = Math.ceil(totalChars * fontSizePx * charFactor) + 12;
    return indexColPx + eqWidthPx + blankWidthPx + 4;
  }

  return indexColPx + estimateStringWidthPx(prompt, fontSizePx, digitSpacingPct) + blankWidthPx + 14;
}

export function computeSafeTextCols(input: SafeTextColsInput): number {
  const safeWidth = Math.max(1, input.maxItemWidthPx);
  const maxFit = Math.floor((input.availableWidthPx + input.colGapPx) / (safeWidth + input.colGapPx));
  return Math.max(1, Math.min(input.preferredCols, maxFit));
}
