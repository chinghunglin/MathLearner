import React from 'react';
import { computeA4PrintableMetrics, computeBalancedPageGaps } from '../core/layoutMetrics';
import {
  getProblemCellSpecs,
  GradeMode,
  isGenericAnswerCorrect,
  shouldShowCellGrade,
} from '../core/practiceGrader';
import {
  DEFAULT_DIGIT_SPACING_PCT,
  DEFAULT_PRINT_MARGIN_MM,
  digitSpacingPctToEm,
} from '../core/settings';
import { GenericMathProblem, ToolSpec } from '../core/tools/toolTypes';
import {
  AlignedEquationWidths,
  computeAlignedEquationWidths,
  computeSafeTextCols,
  estimateTextItemWidthPx,
  parseBinaryEquation,
} from '../core/worksheetTextLayout';
import { MathVisualRenderer } from './MathVisualRenderers';
import { WorksheetHeader } from './WorksheetHeader';

export interface GenericWorksheetPageData {
  pageIndex: number;
  featureCode: string;
  answerUrl: string;
  problems: GenericMathProblem[];
  globalStartIndex: number;
}

interface GenericWorksheetSheetProps {
  spec: ToolSpec;
  title: string;
  subtitle: string;
  problems: GenericMathProblem[];
  pages?: GenericWorksheetPageData[];
  featureCode: string;
  answerUrl: string;
  showAnswer: boolean;
  showDetailedSteps?: boolean;
  showHeaderFields: boolean;
  fontSizePx: number;
  colGapPx: number;
  digitSpacingPct?: number;
  printMarginMm?: number;
  barcodeWidthPx?: number;
  qrCodeSizePx?: number;
  barcodeQrGapPx?: number;
  pageBreakBefore?: boolean;
  practiceMode?: boolean;
  userAnswers?: Record<number, string>;
  cellAnswers?: Record<string, string>;
  gradeMode?: GradeMode;
  score?: number | null;
  onUserAnswerChange?: (problemIndex: number, value: string) => void;
  onCellAnswerChange?: (cellKey: string, value: string) => void;
}

function usesCompactMaxContentGrid(
  code: ToolSpec['code'],
  sampleVisualKind?: GenericMathProblem['visual']['kind'],
): boolean {
  if (sampleVisualKind === 'fraction' || sampleVisualKind === 'abacus-column') {
    return true;
  }
  return (
    code === 'AB' ||
    code === 'MA' ||
    code === 'VM' ||
    code === 'AM' ||
    code === 'KK' ||
    code === 'NP' ||
    code === 'CD' ||
    code === 'NB' ||
    code === 'RD' ||
    code === 'LM' ||
    code === 'MS'
  );
}

export interface GenericLayoutMetrics {
  cols: number;
  perPage: number;
  itemWidthPx: number;
  itemHeightPx: number;
}

function estimateAbacusColumnMetrics(
  problems: GenericMathProblem[],
  fontSizePx: number,
  colGapPx: number,
  availWidthPx: number,
  availHeightPx: number,
  digitSpacingPct: number,
): GenericLayoutMetrics {
  let maxRows = 4;
  let maxRowChars = 1;
  let maxAnswerChars = 2;
  let maxTextWidthPx = 0;
  const extraEm = digitSpacingPctToEm(digitSpacingPct);

  for (const p of problems) {
    if (p.visual.kind === 'abacus-column') {
      maxRows = Math.max(maxRows, p.visual.numbers.length);
      for (const n of p.visual.numbers) {
        const len = Math.abs(n).toLocaleString('en-US').length + (n < 0 ? 1 : 0);
        maxRowChars = Math.max(maxRowChars, len);
      }
      maxAnswerChars = Math.max(maxAnswerChars, p.visual.answer.toLocaleString('en-US').length);
    } else if (p.visual.kind === 'text') {
      const singleAligned = computeAlignedEquationWidths([p.prompt], [p.answerText]);
      const textWidth = estimateTextItemWidthPx(p.prompt, fontSizePx, singleAligned, digitSpacingPct);
      maxTextWidthPx = Math.max(maxTextWidthPx, textWidth);
    }
  }

  const indexColPx = 20;
  const boxInnerChars = Math.max(maxAnswerChars + 1, maxRowChars + 1, 3);
  const colVisualWidthPx =
    indexColPx + Math.ceil((boxInnerChars * (1 + extraEm * 1.5) + 0.5) * fontSizePx * 0.62) + 20;
  const itemWidthPx = Math.max(colVisualWidthPx, maxTextWidthPx);
  const itemHeightPx = Math.ceil((maxRows + 1) * fontSizePx * 1.15) + 12;
  const cols = Math.max(
    1,
    Math.min(8, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))),
  );
  const rows = Math.max(1, Math.floor((availHeightPx + 4) / (itemHeightPx + 4)));
  return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
}

function estimateTextLayoutMetrics(
  spec: ToolSpec,
  problems: GenericMathProblem[],
  fontSizePx: number,
  colGapPx: number,
  availWidthPx: number,
  availHeightPx: number,
  digitSpacingPct: number,
): GenericLayoutMetrics {
  const prompts = problems.map((p) => p.prompt);
  const answerTexts = problems.map((p) => p.answerText);
  const alignedWidths = computeAlignedEquationWidths(prompts, answerTexts);
  let maxItemWidthPx = 120;
  let hasDetail = false;
  for (const p of problems) {
    maxItemWidthPx = Math.max(
      maxItemWidthPx,
      estimateTextItemWidthPx(p.prompt, fontSizePx, alignedWidths, digitSpacingPct),
    );
    if (p.detailText) {
      hasDetail = true;
    }
  }
  const cols = computeSafeTextCols({
    maxItemWidthPx,
    availableWidthPx: availWidthPx,
    colGapPx,
    preferredCols: spec.preferredCols,
  });
  const isCompactSingleLine = spec.code === 'MM' || alignedWidths !== null;
  const baseLinePx =
    spec.code === 'FO'
      ? Math.round(fontSizePx * 1.35 + 4)
      : isCompactSingleLine
        ? Math.round(fontSizePx * 1.5 + 8)
        : Math.round(fontSizePx * 1.45 + 6);
  const detailExtraPx = hasDetail && spec.code !== 'FO' ? 12 : 0;
  const rowGapBudget = spec.code === 'FO' ? 8 : 6;
  const itemHeightPx = Math.max(26, baseLinePx + detailExtraPx);
  const rows = Math.max(1, Math.floor((availHeightPx + rowGapBudget) / (itemHeightPx + rowGapBudget)));
  return {
    cols,
    perPage: cols * rows,
    itemWidthPx: Math.floor(availWidthPx / cols),
    itemHeightPx,
  };
}

export function resolveGenericLayout(
  spec: ToolSpec,
  problems: GenericMathProblem[],
  fontSizePx: number,
  colGapPx: number,
  printMarginMm = DEFAULT_PRINT_MARGIN_MM,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
): GenericLayoutMetrics {
  const area = computeA4PrintableMetrics(printMarginMm);
  const availWidthPx = area.widthPx;
  const availHeightPx = area.bodyHeightPx;
  const sample = problems[0];

  if (spec.code === 'AB' || spec.code === 'MA') {
    const hasColumnVisual = problems.some((p) => p.visual.kind === 'abacus-column');
    if (hasColumnVisual) {
      return estimateAbacusColumnMetrics(
        problems,
        fontSizePx,
        colGapPx,
        availWidthPx,
        availHeightPx,
        digitSpacingPct,
      );
    }
    return estimateTextLayoutMetrics(
      spec,
      problems,
      fontSizePx,
      colGapPx,
      availWidthPx,
      availHeightPx,
      digitSpacingPct,
    );
  }

  if (spec.code === 'NP' && sample?.visual.kind === 'number-pyramid') {
    const layers = sample.visual.rows.length;
    const brickH = Math.max(30, Math.round(fontSizePx * 1.9));
    const brickW = Math.max(44, Math.round(fontSizePx * 2.75));
    const itemWidthPx = layers * brickW + 24;
    const itemHeightPx = layers * brickH + 14;
    const cols = Math.max(1, Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'KK') {
    const cellPx = Math.max(38, Math.round(fontSizePx * 2.2));
    const size = sample?.visual.kind === 'kenken' ? sample.visual.size : 3;
    const itemWidthPx = size * cellPx + 26;
    const itemHeightPx = size * cellPx + 14;
    const cols = Math.max(1, Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'AM' && sample?.visual.kind === 'area-model') {
    const cellH = Math.max(34, Math.round(fontSizePx * 2.1));
    const cellW = Math.max(54, Math.round(fontSizePx * 3.4));
    const itemWidthPx = sample.visual.aParts.length * cellW + 58;
    const itemHeightPx = sample.visual.bParts.length * cellH + Math.round(fontSizePx * 3.2) + 20;
    const cols = Math.max(1, Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'CD') {
    const circleSize = Math.max(28, Math.round(fontSizePx * 1.75));
    const itemWidthPx = circleSize * 2 + Math.round(fontSizePx * 6.5) + 46;
    const itemHeightPx = Math.max(84, Math.round(fontSizePx * 4.1 + 14));
    const cols = Math.max(1, Math.min(3, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'NL') {
    const cols = 2;
    const itemWidthPx = 280;
    const itemHeightPx = 110;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'HG') {
    const isSmallGrid = sample?.visual.kind === 'hundred-grid' && sample.visual.rowHeaders.length <= 5;
    const itemHeightPx = isSmallGrid ? 250 : 410;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: 1, perPage: rows, itemWidthPx: availWidthPx, itemHeightPx };
  }

  if (spec.code === 'NB') {
    const circleSize = Math.max(36, Math.round(fontSizePx * 2.15));
    const itemWidthPx = circleSize * 2 + 52;
    const itemHeightPx = circleSize * 2 + 32;
    const nbCols = Math.max(1, Math.min(5, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: nbCols, perPage: nbCols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'VM') {
    const spacingEm = digitSpacingPctToEm(digitSpacingPct);
    const cellW = Math.max(14, Math.round(fontSizePx * (0.81 + spacingEm)));
    let maxMulCols = 3;
    let maxDivWidth = 0;
    let maxDivSteps = 0;
    let hasMul = false;
    let hasMultiDigitMul = false;
    for (const p of problems) {
      if (p.visual.kind === 'vertical-mul') {
        hasMul = true;
        if (p.visual.b >= 10) {
          hasMultiDigitMul = true;
        }
        const digitCols = Math.max(String(p.visual.a).length, String(p.visual.b).length);
        const ansCols = String(p.visual.answer).length;
        maxMulCols = Math.max(maxMulCols, digitCols + 1, ansCols);
      } else if (p.visual.kind === 'vertical-div') {
        const divDigits = String(p.visual.divisor).length + String(p.visual.dividend).length;
        maxDivWidth = Math.max(
          maxDivWidth,
          22 + Math.ceil(divDigits * fontSizePx * (0.56 + spacingEm)) + 24,
        );
        maxDivSteps = Math.max(maxDivSteps, String(p.visual.quotient).length);
      }
    }
    const mulWidthPx = hasMul ? 26 + maxMulCols * cellW + 8 : 0;
    const itemWidthPx = Math.max(76, mulWidthPx, maxDivWidth);
    const cols = Math.max(
      1,
      Math.min(7, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))),
    );
    const mulHeightPx = hasMul
      ? Math.max(76, Math.round(fontSizePx * (hasMultiDigitMul ? 6.8 : 4.6) + 12))
      : 0;
    const divHeightPx =
      maxDivSteps > 0
        ? Math.round(fontSizePx * 2.8 + maxDivSteps * fontSizePx * 2.25 + fontSizePx * 1.4) + 16
        : 0;
    const itemHeightPx = Math.max(76, mulHeightPx, divHeightPx);
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  if (sample?.visual.kind === 'text') {
    return estimateTextLayoutMetrics(
      spec,
      problems,
      fontSizePx,
      colGapPx,
      availWidthPx,
      availHeightPx,
      digitSpacingPct,
    );
  }

  const cols = fontSizePx >= 30 ? Math.max(1, Math.min(2, spec.preferredCols)) : spec.preferredCols;
  const defaultItemW = Math.floor(availWidthPx / cols);

  if (spec.code === 'BM') {
    const itemHeightPx = Math.max(114, 92 + Math.round(fontSizePx * 1.25));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
  }
  if (spec.code === 'GC' || spec.code === 'CT') {
    const itemHeightPx = 144;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
  }
  if (spec.code === 'FD') {
    const spacingEm = digitSpacingPctToEm(digitSpacingPct);
    const itemWidthPx = Math.max(146, Math.round(fontSizePx * (8.2 + spacingEm * 4.5)));
    const fdCols = Math.max(
      1,
      Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))),
    );
    const itemHeightPx = Math.max(46, Math.round(fontSizePx * 2.25 + 10));
    const rows = Math.max(1, Math.floor((availHeightPx + 6) / (itemHeightPx + 6)));
    return { cols: fdCols, perPage: fdCols * rows, itemWidthPx, itemHeightPx };
  }

  if (spec.code === 'RD') {
    const scale = Math.max(0.75, Math.min(2.0, fontSizePx / 18));
    const itemWidthPx = Math.round(176 * scale) + 28;
    const itemHeightPx = Math.round(128 * scale) + 12;
    const rdCols = Math.max(1, Math.min(3, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: rdCols, perPage: rdCols * rows, itemWidthPx, itemHeightPx };
  }
  if (spec.code === 'LM') {
    const aLen = sample?.visual.kind === 'lattice-mul' ? String(sample.visual.a).length : 2;
    const bLen = sample?.visual.kind === 'lattice-mul' ? String(sample.visual.b).length : 2;
    const cell = Math.max(30, Math.round(fontSizePx * 1.9));
    const itemWidthPx = Math.round(cell * 1.5) + aLen * cell + 28;
    const itemHeightPx = Math.round(cell * 1.5) + bLen * cell + 14;
    const lmCols = Math.max(1, Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: lmCols, perPage: lmCols * rows, itemWidthPx, itemHeightPx };
  }
  if (spec.code === 'MS') {
    const cellPx = Math.max(34, Math.round(fontSizePx * 2.0));
    const itemWidthPx = cellPx * 3 + 32;
    const itemHeightPx = cellPx * 3 + 30;
    const msCols = Math.max(1, Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: msCols, perPage: msCols * rows, itemWidthPx, itemHeightPx };
  }
  if (spec.code === 'TF') {
    const scale = Math.max(0.8, Math.min(1.6, fontSizePx / 18));
    const tfCols = fontSizePx >= 26 ? 1 : 2;
    const itemHeightPx = Math.round(60 * scale) + Math.round(fontSizePx * 1.4) + 14;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: tfCols, perPage: tfCols * rows, itemWidthPx: Math.floor(availWidthPx / tfCols), itemHeightPx };
  }
  if (spec.code === 'BS' || spec.code === 'FW') {
    const scale = Math.max(0.85, Math.min(1.85, fontSizePx / 18));
    const svgBaseH = spec.code === 'BS' ? 92 : 94;
    const svgCols = fontSizePx >= 26 ? 1 : 2;
    const itemHeightPx = Math.round(svgBaseH * scale) + Math.round(fontSizePx * 1.4) + 14;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: svgCols, perPage: svgCols * rows, itemWidthPx: Math.floor(availWidthPx / svgCols), itemHeightPx };
  }
  if (spec.code === 'BB') {
    const scale = Math.max(0.95, Math.min(1.85, fontSizePx / 18));
    let maxSvgW = 180;
    for (const p of problems) {
      if (p.visual.kind === 'base10-blocks') {
        const hW = p.visual.hundreds > 0 ? p.visual.hundreds * 84 + 8 : 0;
        const tW = p.visual.tens > 0 ? p.visual.tens * 19 + 10 : 0;
        const oW = p.visual.ones > 0 ? Math.ceil(p.visual.ones / 5) * 19 : 0;
        maxSvgW = Math.max(maxSvgW, 16 + hW + tW + oW);
      }
    }
    const itemWidthPx = Math.round(maxSvgW * scale) + 28;
    const bbCols = Math.max(1, Math.min(2, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const effectiveScale = Math.min(scale, (Math.floor(availWidthPx / bbCols) - 24) / maxSvgW);
    const itemHeightPx = Math.round(104 * effectiveScale) + Math.round(fontSizePx * 1.4) + 14;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: bbCols, perPage: bbCols * rows, itemWidthPx: Math.floor(availWidthPx / bbCols), itemHeightPx };
  }
  if (spec.code === 'VD') {
    const hintFontPx = Math.max(11, Math.round(fontSizePx * 0.72));
    const estWidthPx = Math.round(hintFontPx * 15.5) + 46;
    const vdCols = Math.max(1, Math.min(2, Math.floor((availWidthPx + colGapPx) / (estWidthPx + colGapPx))));
    const itemHeightPx = Math.max(66, Math.round(fontSizePx * 1.45 + hintFontPx * 1.7 + 22));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: vdCols, perPage: vdCols * rows, itemWidthPx: Math.floor(availWidthPx / vdCols), itemHeightPx };
  }

  const itemHeightPx = Math.max(46, Math.round(fontSizePx * 2.4));
  const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
  return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
}

function isSelfContainedVisual(kind: GenericMathProblem['visual']['kind']): boolean {
  return (
    kind === 'fraction' ||
    kind === 'vertical-mul' ||
    kind === 'vertical-div' ||
    kind === 'cherry-decomp' ||
    kind === 'number-bonds' ||
    kind === 'area-model' ||
    kind === 'kenken' ||
    kind === 'number-pyramid' ||
    kind === 'abacus-column' ||
    kind === 'rechendreieck' ||
    kind === 'lattice-mul' ||
    kind === 'magic-square' ||
    kind === 'vedic-math'
  );
}

function chunkList<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function getColsClass(cols: number): string {
  if (cols <= 1) return 'grid-cols-1';
  if (cols === 2) return 'grid-cols-2';
  if (cols === 3) return 'grid-cols-3';
  if (cols === 4) return 'grid-cols-4';
  if (cols === 5) return 'grid-cols-5';
  return 'grid-cols-6';
}

const TextProblemPrompt: React.FC<{
  problem: GenericMathProblem;
  showAnswer: boolean;
  fontSizePx: number;
  alignedWidths: AlignedEquationWidths | null;
}> = ({ problem, showAnswer, fontSizePx, alignedWidths }) => {
  const parsedEq = alignedWidths ? parseBinaryEquation(problem.prompt) : null;

  if (parsedEq && alignedWidths) {
    const leftWidthCss = `calc(${alignedWidths.maxLeftChars}ch + ${alignedWidths.maxLeftChars} * var(--digit-letter-spacing, 0.12em))`;
    const rightWidthCss = `calc(${alignedWidths.maxRightChars}ch + ${alignedWidths.maxRightChars} * var(--digit-letter-spacing, 0.12em))`;
    return (
      <div
        className="flex items-baseline whitespace-nowrap font-mono font-semibold tabular-nums text-black"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <span className="inline-block shrink-0 text-right" style={{ width: leftWidthCss }}>
          {parsedEq.left}
        </span>
        <span className="mx-0.5 inline-block shrink-0 text-center">{parsedEq.operator}</span>
        <span className="inline-block shrink-0 text-right" style={{ width: rightWidthCss }}>
          {parsedEq.right}
        </span>
        <span className="mx-0.5 inline-block shrink-0 text-center">=</span>
        {showAnswer ? (
          <span className="font-bold text-black">{problem.answerText}</span>
        ) : (
          <span
            className="inline-block shrink-0 border-b border-black"
            style={{ width: `${alignedWidths.answerLineEm}em` }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className="font-mono font-semibold leading-snug text-black"
      style={{ fontSize: `${fontSizePx}px` }}
    >
      <span className="whitespace-pre-wrap">{problem.prompt}</span>
      {showAnswer ? (
        <span className="ml-1 inline-block whitespace-nowrap font-bold text-black">
          {problem.answerText}
        </span>
      ) : (
        !problem.prompt.includes('（') && (
          <span className="ml-1 inline-block w-[3em] whitespace-nowrap border-b border-black" />
        )
      )}
      {showAnswer && problem.detailText && (
        <span className="ml-1.5 inline-block whitespace-nowrap font-sans text-[11px] font-medium text-black">
          （{problem.detailText}）
        </span>
      )}
    </div>
  );
};

function getInputPlaceholder(specCode: ToolSpec['code']): string {
  if (specCode === 'FD') return '例：3/4 或 1.25';
  if (specCode === 'CT') return '例：3:05 或數字';
  if (specCode === 'VM') return '例：24 或 12餘3';
  if (specCode === 'NP') return '輸入頂層數字';
  if (specCode === 'KK') return '例：123 / 231 / 312';
  return '輸入答案';
}

function buildFallbackGenericPages(
  problems: GenericMathProblem[],
  perPage: number,
  featureCode: string,
  answerUrl: string,
): GenericWorksheetPageData[] {
  const chunks = chunkList(problems, perPage);
  let offset = 0;
  return chunks.map((chunk, pageIndex) => {
    const page: GenericWorksheetPageData = {
      pageIndex,
      featureCode,
      answerUrl,
      problems: chunk,
      globalStartIndex: offset,
    };
    offset += chunk.length;
    return page;
  });
}

export const GenericWorksheetSheet: React.FC<GenericWorksheetSheetProps> = ({
  spec,
  title,
  subtitle,
  problems,
  pages: customPages,
  featureCode,
  answerUrl,
  showAnswer,
  showDetailedSteps = false,
  showHeaderFields,
  fontSizePx,
  colGapPx,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
  printMarginMm = DEFAULT_PRINT_MARGIN_MM,
  barcodeWidthPx,
  qrCodeSizePx,
  barcodeQrGapPx,
  pageBreakBefore = false,
  practiceMode = false,
  userAnswers,
  cellAnswers,
  gradeMode = 'none',
  score = null,
  onUserAnswerChange,
  onCellAnswerChange,
}) => {
  const area = computeA4PrintableMetrics(printMarginMm);
  const digitSpacingEm = digitSpacingPctToEm(digitSpacingPct);
  const sampleProblems = customPages?.[0]?.problems ?? problems;
  const sampleVisualKind = sampleProblems[0]?.visual.kind;
  const isAlignedBinaryPage =
    sampleVisualKind === 'text' &&
    computeAlignedEquationWidths(
      sampleProblems.map((item) => item.prompt),
      sampleProblems.map((item) => item.answerText),
    ) !== null;
  const isCompactGrid =
    isAlignedBinaryPage || usesCompactMaxContentGrid(spec.code, sampleVisualKind);
  const layout = resolveGenericLayout(
    spec,
    sampleProblems,
    fontSizePx,
    colGapPx,
    area.marginMm,
    digitSpacingPct,
  );
  const resolvedPages =
    customPages && customPages.length > 0
      ? customPages
      : buildFallbackGenericPages(problems, layout.perPage, featureCode, answerUrl);
  const colsClass = getColsClass(layout.cols);

  return (
    <>
      {resolvedPages.map((page, pageIndex) => {
        const needsBreak = pageIndex > 0 || pageBreakBefore;
        const pageTextPrompts = page.problems
          .filter((item) => item.visual.kind === 'text')
          .map((item) => item.prompt);
        const pageAnswerTexts = page.problems
          .filter((item) => item.visual.kind === 'text')
          .map((item) => item.answerText);
        const alignedWidths =
          pageTextPrompts.length === page.problems.length
            ? computeAlignedEquationWidths(pageTextPrompts, pageAnswerTexts)
            : null;
        const pageHasDetail =
          spec.code !== 'FO' && page.problems.some((item) => Boolean(item.detailText));
        const effectiveItemHeightPx =
          !showAnswer && pageHasDetail
            ? Math.max(26, layout.itemHeightPx - 12)
            : layout.itemHeightPx;
        const balanced = computeBalancedPageGaps({
          pageItemCount: page.problems.length,
          cols: layout.cols,
          itemWidthPx: layout.itemWidthPx,
          itemHeightPx: effectiveItemHeightPx,
          availableWidthPx: area.widthPx,
          availableHeightPx: area.bodyHeightPx,
          minColGapPx: colGapPx,
          maxColGapPx: isCompactGrid && layout.cols <= 2 ? 48 : undefined,
          minRowGapPx: 6,
          maxRowGapPx: spec.code === 'FO' ? (showAnswer ? 6 : 8) : 32,
        });

        return (
          <section
            key={`gsheet-${showAnswer ? 'ans' : 'q'}-${pageIndex}`}
            style={{ padding: `${area.marginMm}mm` }}
            className={`worksheet-paper mx-auto rounded-xl border border-slate-200 text-black shadow-sm ${
              needsBreak ? 'print-page-break mt-8 print:mt-0' : ''
            }`}
          >
            <WorksheetHeader
              title={title}
              subtitle={subtitle}
              showAnswer={showAnswer}
              showHeaderFields={showHeaderFields}
              featureCode={page.featureCode}
              answerUrl={page.answerUrl}
              barcodeWidthPx={barcodeWidthPx}
              qrCodeSizePx={qrCodeSizePx}
              barcodeQrGapPx={barcodeQrGapPx}
              scoreText={
                practiceMode && gradeMode === 'full' && score !== null ? `${score} 分` : null
              }
            />

            <div
              className={`worksheet-body grid ${
                isCompactGrid
                  ? balanced.actualCols >= 3 || (isAlignedBinaryPage && balanced.actualCols === 2)
                    ? 'justify-between'
                    : 'justify-center'
                  : colsClass
              }`}
              style={
                {
                  ...(isCompactGrid
                    ? { gridTemplateColumns: `repeat(${balanced.actualCols}, max-content)` }
                    : {}),
                  columnGap: `${
                    isCompactGrid
                      ? balanced.actualCols >= 3 || (isAlignedBinaryPage && balanced.actualCols === 2)
                        ? colGapPx
                        : Math.max(16, balanced.colGapPx)
                      : Math.max(colGapPx, 16)
                  }px`,
                  rowGap: `${balanced.rowGapPx}px`,
                  '--digit-letter-spacing': `${digitSpacingEm}em`,
                } as React.CSSProperties
              }
            >
              {page.problems.map((p) => {
                const globalIndex = page.globalStartIndex + p.index;
                const isGraphic = p.visual.kind !== 'text';
                const hasInlineCells = getProblemCellSpecs(p).length > 0;
                const showSingleInput = practiceMode && !showAnswer && !hasInlineCells;
                const userVal = userAnswers?.[globalIndex] ?? '';
                const showGrade = shouldShowCellGrade(gradeMode, userVal);
                const correct = gradeMode !== 'none' && isGenericAnswerCorrect(userVal, p.answerText);
                const inputBorder = !showGrade
                  ? 'border-teal-400 bg-teal-50/40 text-slate-900 focus:border-teal-700 focus:bg-white'
                  : correct
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-rose-500 bg-rose-50 text-rose-700';

                const useFixedIndexWidth =
                  alignedWidths !== null || p.visual.kind === 'fraction';
                return (
                  <div
                    key={`${pageIndex}-${p.index}`}
                    className={`flex flex-col ${spec.code === 'FO' ? 'py-0.5' : 'py-1'}`}
                  >
                    <div
                      className={
                        isGraphic
                          ? 'mx-auto flex w-fit items-start gap-1.5'
                          : 'flex items-start gap-1.5'
                      }
                    >
                      <span
                        className={`shrink-0 pt-0.5 font-mono text-xs font-bold text-black ${
                          useFixedIndexWidth ? 'w-[2.4em] text-right' : ''
                        }`}
                      >
                        {p.index}.
                      </span>
                      <div className={isGraphic ? 'min-w-0' : 'min-w-0 flex-1'}>
                        {isGraphic ? (
                          <div className="space-y-1.5">
                            <MathVisualRenderer
                              visual={p.visual}
                              showAnswer={showAnswer}
                              showDetailedSteps={showDetailedSteps}
                              fontSizePx={fontSizePx}
                              digitSpacingPct={digitSpacingPct}
                              problemIndex={globalIndex}
                              practiceMode={practiceMode}
                              cellAnswers={cellAnswers}
                              gradeMode={gradeMode}
                              onCellChange={onCellAnswerChange}
                            />
                            {!isSelfContainedVisual(p.visual.kind) && (
                              <div
                                className="text-center font-semibold text-black"
                                style={{ fontSize: `${Math.max(12, Math.round(fontSizePx * 0.78))}px` }}
                              >
                                {p.prompt}{' '}
                                {p.visual.kind !== 'hundred-grid' &&
                                  (showAnswer ? (
                                    <span className="font-bold text-black">{p.answerText}</span>
                                  ) : (
                                    <span className="inline-block w-16 border-b border-black" />
                                  ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <TextProblemPrompt
                            problem={p}
                            showAnswer={showAnswer}
                            fontSizePx={fontSizePx}
                            alignedWidths={alignedWidths}
                          />
                        )}

                        {showSingleInput && (
                          <div className="no-print mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
                            <input
                              type="text"
                              inputMode="text"
                              data-practice-input="true"
                              aria-label={`第 ${p.index} 題作答`}
                              value={userVal}
                              onChange={(e) => onUserAnswerChange?.(globalIndex, e.target.value)}
                              placeholder={getInputPlaceholder(spec.code)}
                              style={{
                                fontSize: `${Math.max(13, Math.round(fontSizePx * 0.85))}px`,
                                width: `${Math.max(120, Math.round(fontSizePx * 7.2))}px`,
                              }}
                              className={`rounded-lg border-2 px-2 py-1 text-center font-mono font-bold focus:outline-none ${inputBorder}`}
                            />
                            {showGrade && (
                              <span
                                style={{ fontSize: `${Math.max(12, Math.round(fontSizePx * 0.72))}px` }}
                                className={`font-bold ${
                                  correct ? 'text-emerald-600' : 'text-rose-600'
                                }`}
                              >
                                {correct
                                  ? '✓ 正確'
                                  : gradeMode === 'full'
                                    ? `✗ ${p.answerText}`
                                    : '✗ 再算算看'}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
};
