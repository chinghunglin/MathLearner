import React from 'react';
import { DEFAULT_DIGIT_SPACING_PCT, digitSpacingPctToEm } from '../core/settings';
import { ProblemVisual } from '../core/tools/toolTypes';
import {
  computeLongDivisionSteps,
  computeVerticalMulSteps,
} from '../core/verticalMulDivSteps';
import {
  InternationalVisualRenderer,
  MultiCellPracticeProps,
} from './InternationalVisualRenderers';

interface VisualProps extends MultiCellPracticeProps {
  visual: ProblemVisual;
  showAnswer: boolean;
  showDetailedSteps?: boolean;
  fontSizePx: number;
  digitSpacingPct?: number;
}

const ClockFaceSvg: React.FC<{ hours: number; minutes: number }> = ({ hours, minutes }) => {
  const minAngle = minutes * 6 - 90;
  const hourAngle = ((hours % 12) + minutes / 60) * 30 - 90;
  const minRad = (minAngle * Math.PI) / 180;
  const hourRad = (hourAngle * Math.PI) / 180;
  const minX = 50 + Math.cos(minRad) * 32;
  const minY = 50 + Math.sin(minRad) * 32;
  const hourX = 50 + Math.cos(hourRad) * 22;
  const hourY = 50 + Math.sin(hourRad) * 22;

  return (
    <svg viewBox="0 0 100 100" className="mx-auto h-28 w-28" aria-label="時鐘鐘面">
      <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#000000" strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, i) => {
        const deg = (i + 1) * 30 - 90;
        const rad = (deg * Math.PI) / 180;
        const tx = 50 + Math.cos(rad) * 36;
        const ty = 50 + Math.sin(rad) * 36 + 3;
        const x1 = 50 + Math.cos(rad) * 41;
        const y1 = 50 + Math.sin(rad) * 41;
        const x2 = 50 + Math.cos(rad) * 45;
        const y2 = 50 + Math.sin(rad) * 45;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000000" strokeWidth="1.5" />
            <text x={tx} y={ty} textAnchor="middle" fontSize="8" fontWeight="700" fill="#000000">
              {i + 1}
            </text>
          </g>
        );
      })}
      <line x1="50" y1="50" x2={hourX} y2={hourY} stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="50" y1="50" x2={minX} y2={minY} stroke="#000000" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="50" cy="50" r="2.8" fill="#000000" />
    </svg>
  );
};

const GeometryShapeSvg: React.FC<{
  shape: 'rect' | 'square' | 'triangle' | 'parallelogram';
  width: number;
  height: number;
  unit: string;
}> = ({ shape, width, height, unit }) => {
  return (
    <svg viewBox="0 0 180 105" className="mx-auto h-24 w-44" aria-label="幾何圖形">
      {shape === 'rect' && (
        <rect x="35" y="18" width="105" height="60" fill="#ffffff" stroke="#000000" strokeWidth="2" />
      )}
      {shape === 'square' && (
        <rect x="55" y="15" width="66" height="66" fill="#ffffff" stroke="#000000" strokeWidth="2" />
      )}
      {shape === 'triangle' && (
        <>
          <polygon points="35,80 145,80 95,18" fill="#ffffff" stroke="#000000" strokeWidth="2" />
          <line x1="95" y1="18" x2="95" y2="80" stroke="#000000" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      )}
      {shape === 'parallelogram' && (
        <>
          <polygon points="48,18 148,18 128,80 28,80" fill="#ffffff" stroke="#000000" strokeWidth="2" />
          <line x1="48" y1="18" x2="48" y2="80" stroke="#000000" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      )}
      <text x="88" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#000000">
        底 {width} {unit}
      </text>
      {shape !== 'square' && (
        <text x="155" y="52" textAnchor="start" fontSize="10" fontWeight="700" fill="#000000">
          高 {height}
        </text>
      )}
    </svg>
  );
};

const BarChartSvg: React.FC<{ title: string; labels: string[]; values: number[] }> = ({
  title,
  labels,
  values,
}) => {
  const maxVal = Math.max(...values, 1);
  return (
    <svg viewBox="0 0 220 115" className="mx-auto h-28 w-56" aria-label={title}>
      <text x="110" y="13" textAnchor="middle" fontSize="10" fontWeight="700" fill="#000000">
        {title}
      </text>
      <line x1="22" y1="92" x2="208" y2="92" stroke="#000000" strokeWidth="1.5" />
      {values.map((val, idx) => {
        const barHeight = Math.max(8, Math.round((val / maxVal) * 62));
        const x = 32 + idx * 44;
        const y = 92 - barHeight;
        return (
          <g key={labels[idx]}>
            <rect x={x} y={y} width="26" height={barHeight} rx="2" fill="#000000" />
            <text x={x + 13} y={y - 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#000000">
              {val}
            </text>
            <text x={x + 13} y="105" textAnchor="middle" fontSize="9" fontWeight="600" fill="#000000">
              {labels[idx]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const FractionBox: React.FC<{
  num: number;
  den: number;
  minWidthCh?: number;
}> = ({ num, den, minWidthCh }) => (
  <span
    className="inline-flex flex-col items-center align-middle leading-none text-black"
    style={minWidthCh ? { minWidth: `${minWidthCh}ch` } : undefined}
  >
    <span className="w-full border-b-2 border-current px-1 pb-0.5 text-center">{num}</span>
    <span className="w-full px-1 pt-0.5 text-center">{den}</span>
  </span>
);

const AbacusColumnView: React.FC<{
  numbers: number[];
  answer: number;
  showAnswer: boolean;
  fontSizePx: number;
  digitSpacingPct: number;
}> = ({ numbers, answer, showAnswer, fontSizePx, digitSpacingPct }) => {
  const formattedRows = numbers.map((n) => {
    const absText = Math.abs(n).toLocaleString('en-US');
    return n < 0 ? `-${absText}` : absText;
  });
  const answerText = answer.toLocaleString('en-US');
  const maxRowChars = Math.max(...formattedRows.map((row) => row.length), 1);
  const minWidthCh = Math.max(answerText.length + 1, maxRowChars + 1, 3);
  const extraEm = digitSpacingPctToEm(digitSpacingPct);
  const boxMinWidthCh = Number((minWidthCh * (1 + extraEm * 1.5) + 0.5).toFixed(2));

  return (
    <div
      className="mx-auto inline-flex flex-col items-end border border-black bg-white px-2 py-0.5 font-mono font-semibold text-black"
      style={{
        fontSize: `${fontSizePx}px`,
        minWidth: `${boxMinWidthCh}ch`,
        lineHeight: 1.15,
        letterSpacing: `${extraEm}em`,
      }}
    >
      {formattedRows.map((rowText, idx) => (
        <div key={`ab-r-${idx}`} className="w-full text-right whitespace-nowrap">
          {rowText}
        </div>
      ))}
      <div className="mt-0.5 w-full border-t-2 border-black pt-0.5 text-right font-bold whitespace-nowrap">
        {showAnswer ? answerText : '\u00A0'}
      </div>
    </div>
  );
};

function buildRightAlignedCols(value: number, totalCols: number, shiftRight = 0): string[] {
  const chars = String(value).split('');
  const cols = Array<string>(totalCols).fill('');
  const endIdx = totalCols - 1 - shiftRight;
  for (let i = 0; i < chars.length; i += 1) {
    const target = endIdx - (chars.length - 1 - i);
    if (target >= 0 && target < totalCols) {
      cols[target] = chars[i];
    }
  }
  return cols;
}

function buildEndAlignedCols(value: number, totalCols: number, endCol: number): string[] {
  const chars = String(value).split('');
  const cols = Array<string>(totalCols).fill('');
  for (let i = 0; i < chars.length; i += 1) {
    const target = endCol - (chars.length - 1 - i);
    if (target >= 0 && target < totalCols) {
      cols[target] = chars[i];
    }
  }
  return cols;
}

const VerticalMulView: React.FC<{
  a: number;
  b: number;
  answer: number;
  showAnswer: boolean;
  showDetailedSteps: boolean;
  fontSizePx: number;
  digitSpacingPct: number;
}> = ({ a, b, answer, showAnswer, showDetailedSteps, fontSizePx, digitSpacingPct }) => {
  const aChars = String(a).split('');
  const bChars = String(b).split('');
  const ansChars = String(answer).split('');
  const digitCols = Math.max(aChars.length, bChars.length);
  const totalCols = Math.max(digitCols + 1, ansChars.length);
  const cellW = Math.max(14, Math.round(fontSizePx * (0.81 + digitSpacingPctToEm(digitSpacingPct))));
  const carryFontPx = Math.max(9, Math.round(fontSizePx * 0.55));
  const opColIndex = Math.max(0, totalCols - digitCols - 1);
  const rowA = buildRightAlignedCols(a, totalCols);
  const rowB = buildRightAlignedCols(b, totalCols);
  const rowAns = buildRightAlignedCols(answer, totalCols);
  const detail = showAnswer && showDetailedSteps ? computeVerticalMulSteps(a, b, totalCols) : null;
  const hasCarries = detail ? detail.singleDigitCarries.some((c) => c !== '') : false;

  return (
    <div
      className="mx-auto inline-grid font-mono font-semibold leading-snug text-black"
      style={{
        fontSize: `${fontSizePx}px`,
        gridTemplateColumns: `repeat(${totalCols}, ${cellW}px)`,
      }}
    >
      {detail && hasCarries &&
        detail.singleDigitCarries.map((carry, idx) => (
          <div
            key={`mc-${idx}`}
            style={{ fontSize: `${carryFontPx}px` }}
            className="flex items-end justify-center leading-none font-bold text-black"
          >
            {carry}
          </div>
        ))}
      {rowA.map((ch, idx) => (
        <div key={`ma-${idx}`} className="flex items-center justify-center">
          {ch}
        </div>
      ))}
      {rowB.map((ch, idx) => (
        <div
          key={`mb-${idx}`}
          className="flex items-center justify-center border-b-2 border-black pb-0.5"
        >
          {idx === opColIndex && !ch ? '×' : ch}
        </div>
      ))}
      {detail &&
        detail.hasMultiplePartials &&
        detail.partials.map((part, pIdx) => {
          const partCols = buildRightAlignedCols(part.value, totalCols, part.shift);
          const isLastPartial = pIdx === detail.partials.length - 1;
          return partCols.map((ch, cIdx) => (
            <div
              key={`mp-${pIdx}-${cIdx}`}
              className={`flex items-center justify-center ${
                isLastPartial ? 'border-b-2 border-black pb-0.5' : ''
              }`}
            >
              {ch}
            </div>
          ));
        })}
      {rowAns.map((ch, idx) => (
        <div
          key={`mans-${idx}`}
          className="flex min-h-[1.6em] items-center justify-center pt-0.5 font-bold text-black"
        >
          {showAnswer ? ch : ''}
        </div>
      ))}
    </div>
  );
};

const VerticalDivView: React.FC<{
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  showAnswer: boolean;
  showDetailedSteps: boolean;
  fontSizePx: number;
  digitSpacingPct: number;
}> = ({
  dividend,
  divisor,
  quotient,
  remainder,
  showAnswer,
  showDetailedSteps,
  fontSizePx,
  digitSpacingPct,
}) => {
  const divSteps = Math.max(1, String(quotient).length);
  const workSpacePx = Math.round(divSteps * fontSizePx * 2.25 + fontSizePx * 0.5);
  const spacingEm = digitSpacingPctToEm(digitSpacingPct);

  if (showAnswer && showDetailedSteps) {
    const longDiv = computeLongDivisionSteps(dividend, divisor);
    const digitCount = longDiv.dividendDigits.length;
    const cellW = Math.max(14, Math.round(fontSizePx * (0.81 + spacingEm)));
    const lastStep = longDiv.steps[longDiv.steps.length - 1];
    const remCols = buildEndAlignedCols(
      longDiv.finalRemainder,
      digitCount,
      lastStep ? lastStep.endCol : digitCount - 1,
    );

    return (
      <div
        className="mx-auto inline-flex flex-col items-start font-mono font-semibold leading-snug text-black"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <div className="flex items-start">
          <div className="invisible pr-1.5">{divisor}</div>
          <div
            className="grid px-1.5 font-bold"
            style={{ gridTemplateColumns: `repeat(${digitCount}, ${cellW}px)` }}
          >
            {longDiv.quotientCols.map((ch, idx) => (
              <div key={`dq-${idx}`} className="text-center">
                {ch}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-start">
          <div className="pr-1.5 pt-0.5">{divisor}</div>
          <div
            className="grid border-t-2 border-l-2 border-black px-1.5 pt-0.5"
            style={{ gridTemplateColumns: `repeat(${digitCount}, ${cellW}px)` }}
          >
            {longDiv.dividendDigits.map((ch, idx) => (
              <div key={`dd-${idx}`} className="text-center">
                {ch}
              </div>
            ))}
          </div>
        </div>
        {longDiv.steps.map((step, sIdx) => {
          const workCols = buildEndAlignedCols(step.workingValue, digitCount, step.endCol);
          const subCols = buildEndAlignedCols(step.subtractValue, digitCount, step.endCol);
          return (
            <React.Fragment key={`ds-${sIdx}`}>
              {step.showWorkingRow && (
                <div className="flex items-start">
                  <div className="invisible pr-1.5">{divisor}</div>
                  <div
                    className="grid px-1.5"
                    style={{ gridTemplateColumns: `repeat(${digitCount}, ${cellW}px)` }}
                  >
                    {workCols.map((ch, idx) => (
                      <div key={`dw-${sIdx}-${idx}`} className="text-center">
                        {ch}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-start">
                <div className="invisible pr-1.5">{divisor}</div>
                <div
                  className="grid px-1.5"
                  style={{ gridTemplateColumns: `repeat(${digitCount}, ${cellW}px)` }}
                >
                  {subCols.map((ch, idx) => (
                    <div
                      key={`db-${sIdx}-${idx}`}
                      className={`text-center ${
                        idx <= step.endCol && (ch !== '' || workCols[idx] !== '')
                          ? 'border-b border-black'
                          : ''
                      }`}
                    >
                      {ch}
                    </div>
                  ))}
                </div>
              </div>
            </React.Fragment>
          );
        })}
        <div className="flex items-start">
          <div className="invisible pr-1.5">{divisor}</div>
          <div
            className="grid px-1.5 font-bold"
            style={{ gridTemplateColumns: `repeat(${digitCount}, ${cellW}px)` }}
          >
            {remCols.map((ch, idx) => (
              <div key={`dr-${idx}`} className="text-center">
                {ch}
              </div>
            ))}
          </div>
        </div>
        {remainder > 0 && (
          <div className="mt-0.5 w-full text-center font-bold text-black">
            餘 {remainder}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="mx-auto inline-flex flex-col items-center font-mono font-semibold leading-snug text-black"
      style={{ fontSize: `${fontSizePx}px` }}
    >
      <div
        className="min-h-[1.3em] pl-6 font-bold text-black"
        style={{ letterSpacing: `${spacingEm}em` }}
      >
        {showAnswer ? quotient : ''}
      </div>
      <div className="flex items-center">
        <span className="pr-1.5" style={{ letterSpacing: `${spacingEm}em` }}>
          {divisor}
        </span>
        <span
          className="border-t-2 border-l-2 border-black px-2 pt-0.5"
          style={{ letterSpacing: `${spacingEm}em` }}
        >
          {dividend}
        </span>
      </div>
      <div
        className="pt-0.5 font-bold text-black"
        style={{ minHeight: `${workSpacePx}px` }}
      >
        {showAnswer && remainder > 0 ? `餘 ${remainder}` : ''}
      </div>
    </div>
  );
};

export const MathVisualRenderer: React.FC<VisualProps> = ({
  visual,
  showAnswer,
  showDetailedSteps = false,
  fontSizePx,
  digitSpacingPct = DEFAULT_DIGIT_SPACING_PCT,
  problemIndex,
  practiceMode,
  cellAnswers,
  gradeMode,
  onCellChange,
}) => {
  if (visual.kind === 'clock') {
    return <ClockFaceSvg hours={visual.hours} minutes={visual.minutes} />;
  }
  if (visual.kind === 'geometry') {
    return (
      <GeometryShapeSvg
        shape={visual.shape}
        width={visual.width}
        height={visual.height}
        unit={visual.unit}
      />
    );
  }
  if (visual.kind === 'bar-chart') {
    return <BarChartSvg title={visual.title} labels={visual.labels} values={visual.values} />;
  }
  if (visual.kind === 'fraction') {
    const spacingEm = digitSpacingPctToEm(digitSpacingPct);
    const boxMinCh = Number((2 * (1 + spacingEm) + 0.7).toFixed(2));
    return (
      <div
        className="flex items-center justify-center gap-1.5 font-mono font-bold text-black"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <FractionBox num={visual.numA} den={visual.denA} minWidthCh={boxMinCh} />
        <span className="inline-block w-[1.1em] text-center">{visual.operator}</span>
        <FractionBox num={visual.numB} den={visual.denB} minWidthCh={boxMinCh} />
        <span className="inline-block w-[1.1em] text-center">=</span>
        <span className="inline-flex min-w-[2.6em] items-center justify-center">
          {showAnswer ? (
            visual.ansDen === 1 ? (
              <span className="text-black">{visual.ansNum}</span>
            ) : (
              <FractionBox num={visual.ansNum} den={visual.ansDen} minWidthCh={boxMinCh} />
            )
          ) : (
            <span className="inline-block w-[2.4em] border-b-2 border-black" />
          )}
        </span>
      </div>
    );
  }
  if (visual.kind === 'vertical-mul') {
    return (
      <VerticalMulView
        a={visual.a}
        b={visual.b}
        answer={visual.answer}
        showAnswer={showAnswer}
        showDetailedSteps={showDetailedSteps}
        fontSizePx={fontSizePx}
        digitSpacingPct={digitSpacingPct}
      />
    );
  }
  if (visual.kind === 'vertical-div') {
    return (
      <VerticalDivView
        dividend={visual.dividend}
        divisor={visual.divisor}
        quotient={visual.quotient}
        remainder={visual.remainder}
        showAnswer={showAnswer}
        showDetailedSteps={showDetailedSteps}
        fontSizePx={fontSizePx}
        digitSpacingPct={digitSpacingPct}
      />
    );
  }
  if (visual.kind === 'abacus-column') {
    return (
      <AbacusColumnView
        numbers={visual.numbers}
        answer={visual.answer}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
        digitSpacingPct={digitSpacingPct}
      />
    );
  }
  return (
    <InternationalVisualRenderer
      visual={visual}
      showAnswer={showAnswer}
      fontSizePx={fontSizePx}
      problemIndex={problemIndex}
      practiceMode={practiceMode}
      cellAnswers={cellAnswers}
      gradeMode={gradeMode}
      onCellChange={onCellChange}
    />
  );
};
