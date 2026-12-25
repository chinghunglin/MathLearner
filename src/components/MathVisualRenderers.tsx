import React from 'react';
import { ProblemVisual } from '../core/tools/toolTypes';
import {
  InternationalVisualRenderer,
  MultiCellPracticeProps,
} from './InternationalVisualRenderers';

interface VisualProps extends MultiCellPracticeProps {
  visual: ProblemVisual;
  showAnswer: boolean;
  fontSizePx: number;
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
      <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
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
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth="1.5" />
            <text x={tx} y={ty} textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f172a">
              {i + 1}
            </text>
          </g>
        );
      })}
      <line x1="50" y1="50" x2={hourX} y2={hourY} stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="50" y1="50" x2={minX} y2={minY} stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="50" cy="50" r="2.8" fill="#0f172a" />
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
        <rect x="35" y="18" width="105" height="60" fill="#f0fdfa" stroke="#0f172a" strokeWidth="2" />
      )}
      {shape === 'square' && (
        <rect x="55" y="15" width="66" height="66" fill="#f0fdfa" stroke="#0f172a" strokeWidth="2" />
      )}
      {shape === 'triangle' && (
        <>
          <polygon points="35,80 145,80 95,18" fill="#f0fdfa" stroke="#0f172a" strokeWidth="2" />
          <line x1="95" y1="18" x2="95" y2="80" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      )}
      {shape === 'parallelogram' && (
        <>
          <polygon points="48,18 148,18 128,80 28,80" fill="#f0fdfa" stroke="#0f172a" strokeWidth="2" />
          <line x1="48" y1="18" x2="48" y2="80" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="3 3" />
        </>
      )}
      <text x="88" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
        底 {width} {unit}
      </text>
      {shape !== 'square' && (
        <text x="155" y="52" textAnchor="start" fontSize="10" fontWeight="700" fill="#dc2626">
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
      <text x="110" y="13" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
        {title}
      </text>
      <line x1="22" y1="92" x2="208" y2="92" stroke="#334155" strokeWidth="1.5" />
      {values.map((val, idx) => {
        const barHeight = Math.max(8, Math.round((val / maxVal) * 62));
        const x = 32 + idx * 44;
        const y = 92 - barHeight;
        return (
          <g key={labels[idx]}>
            <rect x={x} y={y} width="26" height={barHeight} rx="2" fill="#0f766e" />
            <text x={x + 13} y={y - 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">
              {val}
            </text>
            <text x={x + 13} y="105" textAnchor="middle" fontSize="9" fontWeight="600" fill="#334155">
              {labels[idx]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const FractionBox: React.FC<{ num: number; den: number; highlight?: boolean }> = ({
  num,
  den,
  highlight = false,
}) => (
  <span
    className={`inline-flex flex-col items-center align-middle leading-none ${
      highlight ? 'text-rose-600' : 'text-slate-900'
    }`}
  >
    <span className="border-b-2 border-current px-1 pb-0.5">{num}</span>
    <span className="px-1 pt-0.5">{den}</span>
  </span>
);

export const MathVisualRenderer: React.FC<VisualProps> = ({
  visual,
  showAnswer,
  fontSizePx,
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
    return (
      <div
        className="flex items-center justify-center gap-2 font-mono font-bold"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <FractionBox num={visual.numA} den={visual.denA} />
        <span>{visual.operator}</span>
        <FractionBox num={visual.numB} den={visual.denB} />
        <span>=</span>
        {showAnswer ? (
          visual.ansDen === 1 ? (
            <span className="text-rose-600">{visual.ansNum}</span>
          ) : (
            <FractionBox num={visual.ansNum} den={visual.ansDen} highlight />
          )
        ) : (
          <span className="inline-block w-10 border-b-2 border-slate-400" />
        )}
      </div>
    );
  }
  if (visual.kind === 'vertical-mul') {
    return (
      <div
        className="mx-auto inline-flex flex-col items-end font-mono font-semibold leading-snug text-slate-900"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <div>{visual.a}</div>
        <div className="w-full border-b-2 border-slate-800 text-right">× {visual.b}</div>
        <div className="min-h-[1.6em] pt-0.5 font-bold text-rose-600">
          {showAnswer ? visual.answer : ''}
        </div>
      </div>
    );
  }
  if (visual.kind === 'vertical-div') {
    return (
      <div
        className="mx-auto inline-flex flex-col items-center font-mono font-semibold leading-snug text-slate-900"
        style={{ fontSize: `${fontSizePx}px` }}
      >
        <div className="min-h-[1.3em] pl-6 font-bold text-rose-600">
          {showAnswer ? visual.quotient : ''}
        </div>
        <div className="flex items-center">
          <span className="pr-1">{visual.divisor}</span>
          <span className="border-t-2 border-l-2 border-slate-800 px-2 pt-0.5">
            {visual.dividend}
          </span>
        </div>
        <div className="min-h-[1.3em] pt-0.5 text-xs font-bold text-rose-600">
          {showAnswer && visual.remainder > 0 ? `餘 ${visual.remainder}` : ''}
        </div>
      </div>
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
