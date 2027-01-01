import React from 'react';
import { computeDigitCellPx } from '../core/layoutMetrics';
import { GradeMode, shouldShowCellGrade } from '../core/practiceGrader';
import { DisplayMode, VerticalProblem } from '../core/types';

interface VerticalProblemCardProps {
  problem: VerticalProblem;
  displayMode: DisplayMode;
  showGrid: boolean;
  showAnswer: boolean;
  fontSizePx?: number;
  digitSpacingPct?: number;
  fixedDigitCols?: number;
  practiceMode?: boolean;
  userAnswer?: string;
  gradeMode?: GradeMode;
  isCorrect?: boolean;
  onUserAnswerChange?: (value: string) => void;
}

function toPaddedChars(value: number, totalCols: number): string[] {
  const digits = String(value).split('');
  const padCount = Math.max(0, totalCols - digits.length);
  return [...Array<string>(padCount).fill(''), ...digits];
}

function getColumnMarkLabel(mark: number): string {
  if (mark > 0) {
    return '1';
  }
  if (mark < 0) {
    return '•';
  }
  return '';
}

function buildCarryRow(problem: VerticalProblem, digitCols: number): string[] {
  const cells = Array<string>(digitCols).fill('');
  for (let colFromRight = 0; colFromRight < problem.columnMarks.length; colFromRight += 1) {
    const mark = problem.columnMarks[colFromRight];
    const targetFromRight = colFromRight + 1;
    const arrayIdx = digitCols - 1 - targetFromRight;
    if (mark !== 0 && arrayIdx >= 0 && arrayIdx < digitCols) {
      cells[arrayIdx] = getColumnMarkLabel(mark);
    }
  }
  return cells;
}

export const VerticalProblemCard: React.FC<VerticalProblemCardProps> = ({
  problem,
  displayMode,
  showGrid,
  showAnswer,
  fontSizePx = 18,
  digitSpacingPct,
  fixedDigitCols,
  practiceMode = false,
  userAnswer = '',
  gradeMode = 'none',
  isCorrect = false,
  onUserAnswerChange,
}) => {
  const digitCols =
    fixedDigitCols ?? Math.max(String(problem.a).length, String(problem.b).length);
  const totalCols = digitCols + 1;
  const rowA = toPaddedChars(problem.a, digitCols);
  const rowB = toPaddedChars(problem.b, digitCols);
  const answerStr = String(problem.answer);
  const hasOverflowDigit = answerStr.length > digitCols;
  const overflowAnsDigit = hasOverflowDigit ? answerStr[0] : '';
  const rowAns = toPaddedChars(
    hasOverflowDigit ? Number(answerStr.slice(1)) : problem.answer,
    digitCols,
  );
  const paddedRowAns = hasOverflowDigit
    ? answerStr.slice(1).padStart(digitCols, '0').split('')
    : rowAns;
  const carryRow = buildCarryRow(problem, digitCols);
  const isVertical = displayMode === 'vertical';

  const cellPx = computeDigitCellPx(fontSizePx, digitSpacingPct);
  const indexFontPx = Math.max(10, Math.round(fontSizePx * 0.65));
  const indexColPx = Math.max(20, Math.round(indexFontPx * 2.1));
  const carryFontPx = Math.max(9, Math.round(fontSizePx * 0.55));
  const horizFontPx = Math.max(11, Math.round(fontSizePx * 0.8));

  const cellStyle: React.CSSProperties = {
    width: `${cellPx}px`,
    height: `${cellPx}px`,
    fontSize: `${fontSizePx}px`,
    lineHeight: 1,
  };
  const rowHeightStyle: React.CSSProperties = { height: `${cellPx}px` };
  const gridBorder = showGrid ? 'border border-slate-300' : '';
  const gridTemplate = isVertical
    ? `${indexColPx}px repeat(${totalCols}, ${cellPx}px)`
    : `repeat(${totalCols}, ${cellPx}px)`;

  const showPracticeInput = practiceMode && !showAnswer;
  const showGrade = shouldShowCellGrade(gradeMode, userAnswer);
  const inputBorderClass = !showGrade
    ? 'border-teal-400 bg-teal-50/40 text-slate-900 focus:border-teal-700 focus:bg-white'
    : isCorrect
      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
      : 'border-rose-500 bg-rose-50 text-rose-700';

  return (
    <div className="flex flex-col py-0.5">
      {!isVertical && (
        <div className="mb-0.5 flex items-center justify-center gap-1.5">
          <span style={{ fontSize: `${indexFontPx}px` }} className="font-bold text-black">
            {problem.index}.
          </span>
          <span
            style={{ fontSize: `${horizFontPx}px` }}
            className="font-mono font-bold tracking-wide text-black"
          >
            {problem.a} {problem.operator} {problem.b} ={' '}
            {showAnswer ? <span className="text-black">{problem.answer}</span> : '______'}
          </span>
        </div>
      )}

      <div className="flex justify-center">
        <div
          className="grid font-mono font-semibold text-black"
          style={{ gridTemplateColumns: gridTemplate }}
        >
          {/* Top row: problem index on far left (left of bar), carry/borrow marks above digits */}
          {isVertical && (
            <div style={rowHeightStyle} className="flex items-center justify-end pr-1">
              <span
                style={{ fontSize: `${indexFontPx}px` }}
                className="font-bold leading-none text-black"
              >
                {problem.index}.
              </span>
            </div>
          )}
          <div style={rowHeightStyle} />
          {carryRow.map((mark, idx) => (
            <div
              key={`c-${idx}`}
              style={{ ...rowHeightStyle, fontSize: `${carryFontPx}px` }}
              className="flex items-end justify-center pb-0.5 font-bold text-black"
            >
              {showAnswer ? mark : ''}
            </div>
          ))}

          {/* First operand row */}
          {isVertical && <div style={rowHeightStyle} />}
          <div style={cellStyle} className="flex items-center justify-center" />
          {rowA.map((ch, idx) => (
            <div
              key={`a-${idx}`}
              style={cellStyle}
              className={`${gridBorder} flex items-center justify-center`}
            >
              {isVertical || showAnswer ? ch : ''}
            </div>
          ))}

          {/* Operator and second operand row */}
          {isVertical && <div style={rowHeightStyle} />}
          <div
            style={cellStyle}
            className="flex items-center justify-center border-b-2 border-black font-bold"
          >
            {isVertical || showAnswer ? problem.operator : ''}
          </div>
          {rowB.map((ch, idx) => (
            <div
              key={`b-${idx}`}
              style={cellStyle}
              className={`${gridBorder} flex items-center justify-center border-b-2 border-b-black`}
            >
              {isVertical || showAnswer ? ch : ''}
            </div>
          ))}

          {/* Answer row */}
          {isVertical && <div style={rowHeightStyle} />}
          {showPracticeInput ? (
            <div
              className="no-print flex items-center"
              style={{ gridColumn: `span ${totalCols} / span ${totalCols}`, height: `${cellPx}px` }}
            >
              <input
                type="text"
                inputMode="numeric"
                data-practice-input="true"
                aria-label={`第 ${problem.index} 題答案`}
                value={userAnswer}
                onChange={(e) => onUserAnswerChange?.(e.target.value)}
                placeholder="?"
                style={{ fontSize: `${Math.max(13, Math.round(fontSizePx * 0.9))}px` }}
                className={`h-full w-full rounded border-2 px-1.5 text-right font-mono font-bold tracking-widest focus:outline-none ${inputBorderClass}`}
              />
            </div>
          ) : (
            <>
              <div
                style={cellStyle}
                className={`flex items-center justify-center ${
                  showAnswer && overflowAnsDigit ? 'font-bold text-black' : ''
                }`}
              >
                {showAnswer ? overflowAnsDigit : ''}
              </div>
              {paddedRowAns.map((ch, idx) => (
                <div
                  key={`ans-${idx}`}
                  style={cellStyle}
                  className={`${gridBorder} flex items-center justify-center ${
                    showAnswer ? 'font-bold text-black' : ''
                  }`}
                >
                  {showAnswer ? ch : ''}
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {showPracticeInput && showGrade && (
        <div className="no-print mt-0.5 text-center text-[11px] font-bold">
          {isCorrect ? (
            <span className="text-emerald-600">✓ 正確</span>
          ) : gradeMode === 'full' ? (
            <span className="text-rose-600">✗ 正解：{problem.answer}</span>
          ) : (
            <span className="text-rose-600">✗ 再算算看</span>
          )}
        </div>
      )}
    </div>
  );
};
