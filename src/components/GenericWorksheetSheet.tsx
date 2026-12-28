import React from 'react';
import { computeA4PrintableMetrics, computeBalancedPageGaps } from '../core/layoutMetrics';
import {
  getProblemCellSpecs,
  GradeMode,
  isGenericAnswerCorrect,
  shouldShowCellGrade,
} from '../core/practiceGrader';
import { DEFAULT_PRINT_MARGIN_MM } from '../core/settings';
import { GenericMathProblem, ToolSpec } from '../core/tools/toolTypes';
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
  showHeaderFields: boolean;
  fontSizePx: number;
  colGapPx: number;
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

function usesCompactMaxContentGrid(code: ToolSpec['code']): boolean {
  return (
    code === 'AM' ||
    code === 'KK' ||
    code === 'NP' ||
    code === 'CD' ||
    code === 'NB'
  );
}

export interface GenericLayoutMetrics {
  cols: number;
  perPage: number;
  itemWidthPx: number;
  itemHeightPx: number;
}

export function resolveGenericLayout(
  spec: ToolSpec,
  problems: GenericMathProblem[],
  fontSizePx: number,
  colGapPx: number,
  printMarginMm = DEFAULT_PRINT_MARGIN_MM,
): GenericLayoutMetrics {
  const area = computeA4PrintableMetrics(printMarginMm);
  const availWidthPx = area.widthPx;
  const availHeightPx = area.bodyHeightPx;
  const sample = problems[0];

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
    const itemHeightPx = 108;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx, itemHeightPx };
  }

  const cols = fontSizePx >= 30 ? Math.max(1, Math.min(2, spec.preferredCols)) : spec.preferredCols;
  const defaultItemW = Math.floor(availWidthPx / cols);

  if (spec.code === 'HG') {
    return { cols: 1, perPage: 2, itemWidthPx: availWidthPx, itemHeightPx: 420 };
  }
  if (spec.code === 'BM') {
    const itemHeightPx = Math.max(118, Math.round(fontSizePx * 6.2));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
  }
  if (spec.code === 'GC' || spec.code === 'CT') {
    const itemHeightPx = 152;
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
  }
  if (spec.code === 'NB') {
    const circleSize = Math.max(36, Math.round(fontSizePx * 2.15));
    const itemWidthPx = circleSize * 2 + 56;
    const itemHeightPx = circleSize * 2 + 34;
    const nbCols = Math.max(1, Math.min(4, Math.floor((availWidthPx + colGapPx) / (itemWidthPx + colGapPx))));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols: nbCols, perPage: nbCols * rows, itemWidthPx, itemHeightPx };
  }
  if (spec.code === 'VM') {
    const itemHeightPx = Math.max(104, Math.round(fontSizePx * 5.5));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
  }
  if (spec.code === 'MM') {
    const itemHeightPx = Math.max(38, Math.round(fontSizePx * 2.2));
    const rows = Math.max(1, Math.floor((availHeightPx + 8) / (itemHeightPx + 8)));
    return { cols, perPage: cols * rows, itemWidthPx: defaultItemW, itemHeightPx };
  }
  const itemHeightPx = Math.max(60, Math.round(fontSizePx * 3.2));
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
    kind === 'number-pyramid'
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
  return 'grid-cols-4';
}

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
  showHeaderFields,
  fontSizePx,
  colGapPx,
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
  const sampleProblems = customPages?.[0]?.problems ?? problems;
  const layout = resolveGenericLayout(spec, sampleProblems, fontSizePx, colGapPx, area.marginMm);
  const resolvedPages =
    customPages && customPages.length > 0
      ? customPages
      : buildFallbackGenericPages(problems, layout.perPage, featureCode, answerUrl);
  const colsClass = getColsClass(layout.cols);

  return (
    <>
      {resolvedPages.map((page, pageIndex) => {
        const needsBreak = pageIndex > 0 || pageBreakBefore;
        const balanced = computeBalancedPageGaps({
          pageItemCount: page.problems.length,
          cols: layout.cols,
          itemWidthPx: layout.itemWidthPx,
          itemHeightPx: layout.itemHeightPx,
          availableWidthPx: area.widthPx,
          availableHeightPx: area.bodyHeightPx,
          minColGapPx: colGapPx,
          minRowGapPx: 8,
          maxRowGapPx: 72,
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
              className={`grid ${
                usesCompactMaxContentGrid(spec.code)
                  ? balanced.actualCols > 1
                    ? 'justify-between'
                    : 'justify-center'
                  : colsClass
              }`}
              style={{
                ...(usesCompactMaxContentGrid(spec.code)
                  ? { gridTemplateColumns: `repeat(${balanced.actualCols}, max-content)` }
                  : {}),
                columnGap: `${usesCompactMaxContentGrid(spec.code) ? colGapPx : balanced.colGapPx}px`,
                rowGap: `${balanced.rowGapPx}px`,
              }}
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

                return (
                  <div key={`${pageIndex}-${p.index}`} className="flex flex-col py-1">
                    <div className="flex items-start gap-1.5">
                      <span className="pt-0.5 text-xs font-bold text-black">{p.index}.</span>
                      <div className="min-w-0 flex-1">
                        {isGraphic ? (
                          <div className="space-y-1.5">
                            <MathVisualRenderer
                              visual={p.visual}
                              showAnswer={showAnswer}
                              fontSizePx={fontSizePx}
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
                          <div
                            className="font-mono font-semibold text-black"
                            style={{ fontSize: `${fontSizePx}px` }}
                          >
                            <span>{p.prompt} </span>
                            {showAnswer ? (
                              <span className="font-bold text-black">{p.answerText}</span>
                            ) : (
                              !p.prompt.includes('（') && (
                                <span className="inline-block w-14 border-b border-black" />
                              )
                            )}
                            {showAnswer && p.detailText && (
                              <div className="mt-0.5 text-[11px] font-sans font-medium text-black">
                                {p.detailText}
                              </div>
                            )}
                          </div>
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
