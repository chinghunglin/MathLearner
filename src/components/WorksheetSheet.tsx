import React from 'react';
import {
  A4_PRINTABLE_WIDTH_PX,
  computeBalancedPageGaps,
  computePageCapacity,
  paginateProblems,
} from '../core/layoutMetrics';
import { GradeMode, isNumericAnswerCorrect } from '../core/practiceGrader';
import { VerticalAddSubConfig, VerticalProblem } from '../core/types';
import { BarcodeStrip } from './BarcodeStrip';
import { FitSingleLine } from './FitSingleLine';
import { Logo } from './Logo';
import { VerticalProblemCard } from './VerticalProblemCard';

interface WorksheetSheetProps {
  title: string;
  config: VerticalAddSubConfig;
  problems: VerticalProblem[];
  featureCode: string;
  answerUrl: string;
  showAnswer: boolean;
  fontSizePx?: number;
  colGapPx?: number;
  barcodeWidthPx?: number;
  qrCodeSizePx?: number;
  pageBreakBefore?: boolean;
  practiceMode?: boolean;
  userAnswers?: Record<number, string>;
  gradeMode?: GradeMode;
  score?: number | null;
  onUserAnswerChange?: (problemIndex: number, value: string) => void;
}

const OPERATION_LABELS: Record<VerticalAddSubConfig['operation'], string> = {
  add: '直式加法',
  sub: '直式減法',
  mix: '直式加減混合',
};

const CARRY_LABELS: Record<VerticalAddSubConfig['carryBorrow'], string> = {
  any: '隨機進退位',
  none: '不進退位',
  required: '必須進退位',
  chain: '連續進退位',
};

export const WorksheetSheet: React.FC<WorksheetSheetProps> = ({
  title,
  config,
  problems,
  featureCode,
  answerUrl,
  showAnswer,
  fontSizePx = 18,
  colGapPx = 6,
  barcodeWidthPx,
  qrCodeSizePx,
  pageBreakBefore = false,
  practiceMode = false,
  userAnswers,
  gradeMode = 'none',
  score = null,
  onUserAnswerChange,
}) => {
  const maxDigits = Math.max(config.digitsA, config.digitsB);
  const metrics = computePageCapacity(maxDigits, fontSizePx, config.displayMode, colGapPx);
  const pages = paginateProblems(problems, metrics);
  const subtitle = `${OPERATION_LABELS[config.operation]}・${config.digitsA}位數與${config.digitsB}位數・${CARRY_LABELS[config.carryBorrow]}・共 ${config.count} 題`;

  return (
    <>
      {pages.map((pageProblems, pageIndex) => {
        const isFirstPage = pageIndex === 0;
        const needsPageBreak = pageIndex > 0 || pageBreakBefore;
        const pageBadge = pages.length > 1 ? `（第 ${pageIndex + 1}/${pages.length} 頁）` : '';
        const balanced = computeBalancedPageGaps({
          pageItemCount: pageProblems.length,
          cols: metrics.cols,
          itemWidthPx: metrics.cardWidthPx,
          itemHeightPx: metrics.cardHeightPx,
          availableWidthPx: A4_PRINTABLE_WIDTH_PX,
          availableHeightPx: isFirstPage ? 978 : 1026,
          minColGapPx: colGapPx,
          minRowGapPx: 6,
          maxRowGapPx: 72,
        });

        return (
          <section
            key={`sheet-${showAnswer ? 'ans' : 'q'}-${pageIndex}`}
            className={`worksheet-paper mx-auto rounded-xl border border-slate-200 p-5 shadow-sm ${
              needsPageBreak ? 'print-page-break mt-8 print:mt-0' : ''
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

                  {config.showHeaderFields && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1.5 text-xs font-semibold leading-7 text-slate-700">
                      <span>班級：_______</span>
                      <span>姓名：___________</span>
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

                <BarcodeStrip
                  featureCode={featureCode}
                  answerUrl={answerUrl}
                  compact
                  barcodeWidthPx={barcodeWidthPx}
                  qrCodeSizePx={qrCodeSizePx}
                />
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
              className={`grid ${balanced.actualCols > 1 ? 'justify-between' : 'justify-center'}`}
              style={{
                gridTemplateColumns: `repeat(${balanced.actualCols}, max-content)`,
                columnGap: `${colGapPx}px`,
                rowGap: `${balanced.rowGapPx}px`,
              }}
            >
              {pageProblems.map((problem) => {
                const userVal = userAnswers?.[problem.index] ?? '';
                const correct = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, problem.answer);
                return (
                  <VerticalProblemCard
                    key={problem.index}
                    problem={problem}
                    displayMode={config.displayMode}
                    showGrid={config.showGrid}
                    showAnswer={showAnswer}
                    fontSizePx={fontSizePx}
                    fixedDigitCols={maxDigits}
                    practiceMode={practiceMode}
                    userAnswer={userVal}
                    gradeMode={gradeMode}
                    isCorrect={correct}
                    onUserAnswerChange={(val) => onUserAnswerChange?.(problem.index, val)}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
};
