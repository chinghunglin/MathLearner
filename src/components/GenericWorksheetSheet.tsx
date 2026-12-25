import React from 'react';
import {
  getProblemCellSpecs,
  GradeMode,
  isGenericAnswerCorrect,
  shouldShowCellGrade,
} from '../core/practiceGrader';
import { GenericMathProblem, ToolSpec } from '../core/tools/toolTypes';
import { BarcodeStrip } from './BarcodeStrip';
import { FitSingleLine } from './FitSingleLine';
import { Logo } from './Logo';
import { MathVisualRenderer } from './MathVisualRenderers';

interface GenericWorksheetSheetProps {
  spec: ToolSpec;
  title: string;
  subtitle: string;
  problems: GenericMathProblem[];
  featureCode: string;
  answerUrl: string;
  showAnswer: boolean;
  showHeaderFields: boolean;
  fontSizePx: number;
  colGapPx: number;
  pageBreakBefore?: boolean;
  practiceMode?: boolean;
  userAnswers?: Record<number, string>;
  cellAnswers?: Record<string, string>;
  gradeMode?: GradeMode;
  score?: number | null;
  onUserAnswerChange?: (problemIndex: number, value: string) => void;
  onCellAnswerChange?: (cellKey: string, value: string) => void;
}

const A4_WIDTH_PX = 720;
const A4_BODY_HEIGHT_PX = 978;

function usesCompactMaxContentGrid(code: ToolSpec['code']): boolean {
  return (
    code === 'AM' ||
    code === 'KK' ||
    code === 'NP' ||
    code === 'CD' ||
    code === 'NB'
  );
}

export function resolveGenericLayout(
  spec: ToolSpec,
  problems: GenericMathProblem[],
  fontSizePx: number,
  colGapPx: number,
): { cols: number; perPage: number } {
  const sample = problems[0];

  if (spec.code === 'NP' && sample?.visual.kind === 'number-pyramid') {
    const layers = sample.visual.rows.length;
    const brickH = Math.max(30, Math.round(fontSizePx * 1.9));
    const brickW = Math.max(44, Math.round(fontSizePx * 2.75));
    const itemW = layers * brickW + 24;
    const itemH = layers * brickH + 20;
    const cols = Math.max(1, Math.min(4, Math.floor((A4_WIDTH_PX + colGapPx) / (itemW + colGapPx))));
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / itemH));
    return { cols, perPage: cols * rows };
  }

  if (spec.code === 'KK') {
    const cellPx = Math.max(38, Math.round(fontSizePx * 2.2));
    const size = sample?.visual.kind === 'kenken' ? sample.visual.size : 3;
    const itemW = size * cellPx + 26;
    const itemH = size * cellPx + 20;
    const cols = Math.max(1, Math.min(4, Math.floor((A4_WIDTH_PX + colGapPx) / (itemW + colGapPx))));
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / itemH));
    return { cols, perPage: cols * rows };
  }

  if (spec.code === 'AM' && sample?.visual.kind === 'area-model') {
    const cellH = Math.max(34, Math.round(fontSizePx * 2.1));
    const cellW = Math.max(54, Math.round(fontSizePx * 3.4));
    const itemW = sample.visual.aParts.length * cellW + 58;
    const itemH = sample.visual.bParts.length * cellH + Math.round(fontSizePx * 3.2) + 28;
    const cols = Math.max(1, Math.min(4, Math.floor((A4_WIDTH_PX + colGapPx) / (itemW + colGapPx))));
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / itemH));
    return { cols, perPage: cols * rows };
  }

  if (spec.code === 'CD') {
    const itemW = Math.max(150, Math.round(fontSizePx * 8.5));
    const itemH = Math.max(88, Math.round(fontSizePx * 4.1 + 20));
    const cols = Math.max(1, Math.min(4, Math.floor((A4_WIDTH_PX + colGapPx) / (itemW + colGapPx))));
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / itemH));
    return { cols, perPage: cols * rows };
  }

  if (spec.code === 'NL') {
    const cols = 2;
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / 116));
    return { cols, perPage: cols * rows };
  }

  const cols = fontSizePx >= 30 ? Math.max(1, Math.min(2, spec.preferredCols)) : spec.preferredCols;

  if (spec.code === 'HG') {
    return { cols: 1, perPage: 2 };
  }
  if (spec.code === 'BM') {
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / Math.max(125, fontSizePx * 6.5)));
    return { cols, perPage: cols * rows };
  }
  if (spec.code === 'GC' || spec.code === 'CT') {
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / 160));
    return { cols, perPage: cols * rows };
  }
  if (spec.code === 'NB') {
    const circleSize = Math.max(36, Math.round(fontSizePx * 2.15));
    const itemW = circleSize * 2 + 56;
    const itemH = circleSize * 2 + 40;
    const nbCols = Math.max(1, Math.min(4, Math.floor((A4_WIDTH_PX + colGapPx) / (itemW + colGapPx))));
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / itemH));
    return { cols: nbCols, perPage: nbCols * rows };
  }
  if (spec.code === 'VM') {
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / Math.max(110, fontSizePx * 5.8)));
    return { cols, perPage: cols * rows };
  }
  if (spec.code === 'MM') {
    const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / Math.max(44, fontSizePx * 2.4)));
    return { cols, perPage: cols * rows };
  }
  const rows = Math.max(1, Math.floor(A4_BODY_HEIGHT_PX / Math.max(66, fontSizePx * 3.4)));
  return { cols, perPage: cols * rows };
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

export const GenericWorksheetSheet: React.FC<GenericWorksheetSheetProps> = ({
  spec,
  title,
  subtitle,
  problems,
  featureCode,
  answerUrl,
  showAnswer,
  showHeaderFields,
  fontSizePx,
  colGapPx,
  pageBreakBefore = false,
  practiceMode = false,
  userAnswers,
  cellAnswers,
  gradeMode = 'none',
  score = null,
  onUserAnswerChange,
  onCellAnswerChange,
}) => {
  const { cols, perPage } = resolveGenericLayout(spec, problems, fontSizePx, colGapPx);
  const pages = chunkList(problems, perPage);
  const colsClass = getColsClass(cols);

  return (
    <>
      {pages.map((pageProblems, pageIndex) => {
        const isFirstPage = pageIndex === 0;
        const needsBreak = pageIndex > 0 || pageBreakBefore;
        const pageBadge = pages.length > 1 ? `（第 ${pageIndex + 1}/${pages.length} 頁）` : '';

        return (
          <section
            key={`gsheet-${showAnswer ? 'ans' : 'q'}-${pageIndex}`}
            className={`worksheet-paper mx-auto rounded-xl border border-slate-200 p-5 shadow-sm ${
              needsBreak ? 'print-page-break mt-8 print:mt-0' : ''
            }`}
          >
            {isFirstPage ? (
              <header className="mb-3 flex items-center justify-between gap-3 border-b-2 border-slate-800 pb-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Logo compact />
                    <FitSingleLine
                      watchKey={`${title}|${pageBadge}|${showAnswer ? '1' : '0'}`}
                      maxFontPx={18}
                      minFontPx={11}
                      className="font-extrabold leading-tight text-slate-900"
                    >
                      <span>{title}</span>
                      {pageBadge && <span>{pageBadge}</span>}
                      {showAnswer && (
                        <span className="ml-1.5 rounded bg-rose-100 px-1.5 py-0.5 text-[0.75em] font-bold text-rose-700">
                          解答卷
                        </span>
                      )}
                    </FitSingleLine>
                  </div>
                  <p className="truncate text-[11px] font-medium text-slate-500">{subtitle}</p>

                  {showHeaderFields && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-700">
                      <span>班級：_______</span>
                      <span>姓名：___________</span>
                      <span>日期：___ / ___</span>
                      <span>
                        得分：
                        {practiceMode && gradeMode === 'full' && score !== null ? (
                          <span className="no-print font-extrabold text-rose-600">{score} 分</span>
                        ) : (
                          '______'
                        )}
                      </span>
                    </div>
                  )}
                </div>

                <BarcodeStrip featureCode={featureCode} answerUrl={answerUrl} compact />
              </header>
            ) : (
              <header className="mb-3 flex items-center justify-between gap-2 border-b border-slate-300 pb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-800">
                    {title}
                    {pageBadge}
                  </span>
                  {showAnswer && (
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">
                      解答卷
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-500">
                  {featureCode}
                </span>
              </header>
            )}

            <div
              className={`grid ${
                usesCompactMaxContentGrid(spec.code) ? 'justify-center gap-y-2' : `${colsClass} gap-y-3`
              }`}
              style={{
                ...(usesCompactMaxContentGrid(spec.code)
                  ? { gridTemplateColumns: `repeat(${cols}, max-content)` }
                  : {}),
                columnGap: `${colGapPx}px`,
              }}
            >
              {pageProblems.map((p) => {
                const isGraphic = p.visual.kind !== 'text';
                const hasInlineCells = getProblemCellSpecs(p).length > 0;
                const showSingleInput = practiceMode && !showAnswer && !hasInlineCells;
                const userVal = userAnswers?.[p.index] ?? '';
                const showGrade = shouldShowCellGrade(gradeMode, userVal);
                const correct = gradeMode !== 'none' && isGenericAnswerCorrect(userVal, p.answerText);
                const inputBorder = !showGrade
                  ? 'border-teal-400 bg-teal-50/40 text-slate-900 focus:border-teal-700 focus:bg-white'
                  : correct
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-rose-500 bg-rose-50 text-rose-700';

                return (
                  <div key={p.index} className="flex flex-col py-1">
                    <div className="flex items-start gap-1.5">
                      <span className="pt-0.5 text-xs font-bold text-slate-500">{p.index}.</span>
                      <div className="min-w-0 flex-1">
                        {isGraphic ? (
                          <div className="space-y-1.5">
                            <MathVisualRenderer
                              visual={p.visual}
                              showAnswer={showAnswer}
                              fontSizePx={fontSizePx}
                              problemIndex={p.index}
                              practiceMode={practiceMode}
                              cellAnswers={cellAnswers}
                              gradeMode={gradeMode}
                              onCellChange={onCellAnswerChange}
                            />
                            {!isSelfContainedVisual(p.visual.kind) && (
                              <div
                                className="text-center font-semibold text-slate-800"
                                style={{ fontSize: `${Math.max(12, Math.round(fontSizePx * 0.78))}px` }}
                              >
                                {p.prompt}{' '}
                                {p.visual.kind !== 'hundred-grid' &&
                                  (showAnswer ? (
                                    <span className="font-bold text-rose-600">{p.answerText}</span>
                                  ) : (
                                    <span className="inline-block w-16 border-b border-slate-400" />
                                  ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div
                            className="font-mono font-semibold text-slate-900"
                            style={{ fontSize: `${fontSizePx}px` }}
                          >
                            <span>{p.prompt} </span>
                            {showAnswer ? (
                              <span className="font-bold text-rose-600">{p.answerText}</span>
                            ) : (
                              !p.prompt.includes('（') && (
                                <span className="inline-block w-14 border-b border-slate-400" />
                              )
                            )}
                            {showAnswer && p.detailText && (
                              <div className="mt-0.5 text-[11px] font-sans font-medium text-amber-700">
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
                              onChange={(e) => onUserAnswerChange?.(p.index, e.target.value)}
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
