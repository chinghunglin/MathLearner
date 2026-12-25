import React from 'react';
import { isGenericAnswerCorrect } from '../core/practiceGrader';
import { GenericMathProblem, ToolSpec } from '../core/tools/toolTypes';
import { BarcodeStrip } from './BarcodeStrip';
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
  graded?: boolean;
  score?: number | null;
  onUserAnswerChange?: (problemIndex: number, value: string) => void;
}

function getItemsPerPage(spec: ToolSpec, fontSizePx: number): number {
  if (spec.code === 'HG') {
    return 2;
  }
  if (spec.code === 'KK') {
    return 6;
  }
  if (spec.code === 'BM' || spec.code === 'AM' || spec.code === 'NL') {
    return 8;
  }
  if (spec.code === 'GC' || spec.code === 'CT' || spec.code === 'NP') {
    return 9;
  }
  if (spec.code === 'CD' || spec.code === 'NB') {
    return 12;
  }
  if (spec.code === 'VM') {
    return fontSizePx >= 24 ? 12 : 20;
  }
  if (spec.code === 'MM') {
    return fontSizePx >= 24 ? 24 : 40;
  }
  return fontSizePx >= 24 ? 12 : 20;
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

function resolveColsClass(preferredCols: number, fontSizePx: number): string {
  const cols = fontSizePx >= 30 ? Math.max(1, Math.min(2, preferredCols)) : preferredCols;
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
  graded = false,
  score = null,
  onUserAnswerChange,
}) => {
  const perPage = getItemsPerPage(spec, fontSizePx);
  const pages = chunkList(problems, perPage);
  const colsClass = resolveColsClass(spec.preferredCols, fontSizePx);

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
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <div className="flex items-center gap-2">
                      <Logo compact />
                      <h2 className="text-lg font-extrabold leading-tight text-slate-900">
                        {title}
                        {pageBadge}
                        {showAnswer && (
                          <span className="ml-2 rounded bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                            解答卷
                          </span>
                        )}
                      </h2>
                    </div>
                    <p className="text-[11px] font-medium text-slate-500">{subtitle}</p>
                  </div>

                  {showHeaderFields && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-700">
                      <span>班級：_______</span>
                      <span>姓名：___________</span>
                      <span>日期：___ / ___</span>
                      <span>
                        得分：
                        {practiceMode && graded && score !== null ? (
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
              className={`grid ${colsClass} gap-y-3`}
              style={{ columnGap: `${colGapPx}px` }}
            >
              {pageProblems.map((p) => {
                const isGraphic = p.visual.kind !== 'text';
                const showPracticeInput = practiceMode && !showAnswer && p.visual.kind !== 'hundred-grid';
                const userVal = userAnswers?.[p.index] ?? '';
                const correct = graded && isGenericAnswerCorrect(userVal, p.answerText);
                const inputBorder = !graded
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

                        {showPracticeInput && (
                          <div className="no-print mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
                            <input
                              type="text"
                              inputMode="text"
                              aria-label={`第 ${p.index} 題作答`}
                              value={userVal}
                              onChange={(e) => onUserAnswerChange?.(p.index, e.target.value)}
                              placeholder={getInputPlaceholder(spec.code)}
                              className={`w-36 rounded-lg border-2 px-2 py-1 text-center font-mono text-sm font-bold focus:outline-none ${inputBorder}`}
                            />
                            {graded && (
                              <span
                                className={`text-xs font-bold ${
                                  correct ? 'text-emerald-600' : 'text-rose-600'
                                }`}
                              >
                                {correct ? '✓ 正確' : `✗ ${p.answerText}`}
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
