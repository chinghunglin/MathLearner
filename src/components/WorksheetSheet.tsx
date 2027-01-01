import React from 'react';
import {
  computeA4PrintableMetrics,
  computeBalancedPageGaps,
  computePageCapacity,
  paginateProblems,
} from '../core/layoutMetrics';
import { GradeMode, isNumericAnswerCorrect } from '../core/practiceGrader';
import {
  DEFAULT_DIGIT_SPACING_PCT,
  DEFAULT_PRINT_MARGIN_MM,
  digitSpacingPctToEm,
} from '../core/settings';
import { VerticalAddSubConfig, VerticalProblem } from '../core/types';
import { VerticalProblemCard } from './VerticalProblemCard';
import { WorksheetHeader } from './WorksheetHeader';

export interface VerticalWorksheetPageData {
  pageIndex: number;
  featureCode: string;
  answerUrl: string;
  problems: VerticalProblem[];
  globalStartIndex: number;
}

interface WorksheetSheetProps {
  title: string;
  config: VerticalAddSubConfig;
  problems: VerticalProblem[];
  pages?: VerticalWorksheetPageData[];
  featureCode: string;
  answerUrl: string;
  showAnswer: boolean;
  fontSizePx?: number;
  colGapPx?: number;
  digitSpacingPct?: number;
  printMarginMm?: number;
  barcodeWidthPx?: number;
  qrCodeSizePx?: number;
  barcodeQrGapPx?: number;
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

function buildFallbackPages(
  problems: VerticalProblem[],
  metrics: ReturnType<typeof computePageCapacity>,
  featureCode: string,
  answerUrl: string,
): VerticalWorksheetPageData[] {
  const chunks = paginateProblems(problems, metrics);
  let offset = 0;
  return chunks.map((chunk, pageIndex) => {
    const page: VerticalWorksheetPageData = {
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

export const WorksheetSheet: React.FC<WorksheetSheetProps> = ({
  title,
  config,
  problems,
  pages: customPages,
  featureCode,
  answerUrl,
  showAnswer,
  fontSizePx = 18,
  colGapPx = 6,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
  printMarginMm = DEFAULT_PRINT_MARGIN_MM,
  barcodeWidthPx,
  qrCodeSizePx,
  barcodeQrGapPx,
  pageBreakBefore = false,
  practiceMode = false,
  userAnswers,
  gradeMode = 'none',
  score = null,
  onUserAnswerChange,
}) => {
  const area = computeA4PrintableMetrics(printMarginMm);
  const maxDigits = Math.max(config.digitsA, config.digitsB);
  const metrics = computePageCapacity(
    maxDigits,
    fontSizePx,
    config.displayMode,
    colGapPx,
    area.marginMm,
    digitSpacingPct,
  );
  const digitSpacingEm = digitSpacingPctToEm(digitSpacingPct);
  const resolvedPages =
    customPages && customPages.length > 0
      ? customPages
      : buildFallbackPages(problems, metrics, featureCode, answerUrl);

  return (
    <>
      {resolvedPages.map((page, pageIndex) => {
        const needsPageBreak = pageIndex > 0 || pageBreakBefore;
        const subtitle = `${OPERATION_LABELS[config.operation]}・${config.digitsA}位數與${config.digitsB}位數・${CARRY_LABELS[config.carryBorrow]}・本頁 ${page.problems.length} 題`;
        const balanced = computeBalancedPageGaps({
          pageItemCount: page.problems.length,
          cols: metrics.cols,
          itemWidthPx: metrics.cardWidthPx,
          itemHeightPx: metrics.cardHeightPx,
          availableWidthPx: area.widthPx,
          availableHeightPx: area.bodyHeightPx,
          minColGapPx: colGapPx,
          maxColGapPx: metrics.cols <= 2 ? 48 : undefined,
          minRowGapPx: 6,
          maxRowGapPx: 36,
        });

        return (
          <section
            key={`sheet-${showAnswer ? 'ans' : 'q'}-${pageIndex}`}
            style={{ padding: `${area.marginMm}mm` }}
            className={`worksheet-paper mx-auto rounded-xl border border-slate-200 text-black shadow-sm ${
              needsPageBreak ? 'print-page-break mt-8 print:mt-0' : ''
            }`}
          >
            <WorksheetHeader
              title={title}
              subtitle={subtitle}
              showAnswer={showAnswer}
              showHeaderFields={config.showHeaderFields}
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
              className={`worksheet-body grid ${balanced.actualCols >= 3 ? 'justify-between' : 'justify-center'}`}
              style={
                {
                  gridTemplateColumns: `repeat(${balanced.actualCols}, max-content)`,
                  columnGap: `${balanced.actualCols >= 3 ? colGapPx : balanced.colGapPx}px`,
                  rowGap: `${balanced.rowGapPx}px`,
                  '--digit-letter-spacing': `${digitSpacingEm}em`,
                } as React.CSSProperties
              }
            >
              {page.problems.map((problem) => {
                const globalIndex = page.globalStartIndex + problem.index;
                const userVal = userAnswers?.[globalIndex] ?? '';
                const correct =
                  gradeMode !== 'none' && isNumericAnswerCorrect(userVal, problem.answer);
                return (
                  <VerticalProblemCard
                    key={`${pageIndex}-${problem.index}`}
                    problem={problem}
                    displayMode={config.displayMode}
                    showGrid={config.showGrid}
                    showAnswer={showAnswer}
                    fontSizePx={fontSizePx}
                    digitSpacingPct={digitSpacingPct}
                    fixedDigitCols={maxDigits}
                    practiceMode={practiceMode}
                    userAnswer={userVal}
                    gradeMode={gradeMode}
                    isCorrect={correct}
                    onUserAnswerChange={(val) => onUserAnswerChange?.(globalIndex, val)}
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
