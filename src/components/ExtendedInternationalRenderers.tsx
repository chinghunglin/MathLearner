import React from 'react';
import {
  GradeMode,
  isNumericAnswerCorrect,
  shouldShowCellGrade,
} from '../core/practiceGrader';
import { ProblemVisual } from '../core/tools/toolTypes';
import { MultiCellPracticeProps } from './InternationalVisualRenderers';

interface ExtendedVisualProps extends MultiCellPracticeProps {
  visual: ProblemVisual;
  showAnswer: boolean;
  fontSizePx: number;
}

function getCellClass(gradeMode: GradeMode, userVal: string, ok: boolean): string {
  if (!shouldShowCellGrade(gradeMode, userVal)) {
    return 'bg-teal-50/50 text-slate-900 focus:bg-white';
  }
  return ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700';
}

const TenFramesSvg: React.FC<{
  a: number;
  b: number;
  mode: 'count' | 'add' | 'sub';
  fontSizePx: number;
}> = ({ a, b, mode, fontSizePx }) => {
  const scale = Math.max(0.8, Math.min(1.6, fontSizePx / 18));
  const showTwoFrames = mode === 'add' || (mode === 'sub' && a > 10);
  const drawFrame = (ox: number, filledCount: number, hollowCount: number, crossStart: number) => (
    <g key={ox}>
      {Array.from({ length: 10 }, (_, idx) => {
        const col = idx % 5;
        const row = Math.floor(idx / 5);
        const cx = ox + col * 22 + 11;
        const cy = 8 + row * 22 + 11;
        const isFilled = idx < filledCount;
        const isHollow = !isFilled && idx < filledCount + hollowCount;
        const isCrossed = crossStart >= 0 && idx >= crossStart && idx < filledCount;
        return (
          <g key={idx}>
            <rect
              x={ox + col * 22}
              y={8 + row * 22}
              width="22"
              height="22"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="1.4"
            />
            {isFilled && <circle cx={cx} cy={cy} r="6.5" fill="#000000" />}
            {isHollow && <circle cx={cx} cy={cy} r="6.2" fill="#ffffff" stroke="#000000" strokeWidth="1.8" />}
            {isCrossed && (
              <line x1={cx - 8} y1={cy - 8} x2={cx + 8} y2={cy + 8} stroke="#000000" strokeWidth="2.2" />
            )}
          </g>
        );
      })}
    </g>
  );

  if (!showTwoFrames) {
    const crossStart = mode === 'sub' ? Math.max(0, a - b) : -1;
    return (
      <svg
        viewBox="0 0 126 60"
        style={{ width: `${Math.round(126 * scale)}px`, height: `${Math.round(60 * scale)}px` }}
        className="mx-auto max-w-full"
        aria-label="十格陣"
      >
        {drawFrame(8, a, 0, crossStart)}
      </svg>
    );
  }

  if (mode === 'add') {
    const firstHollow = Math.min(10 - a, b);
    const secondHollow = Math.max(0, b - firstHollow);
    return (
      <svg
        viewBox="0 0 248 60"
        style={{ width: `${Math.round(248 * scale)}px`, height: `${Math.round(60 * scale)}px` }}
        className="mx-auto max-w-full"
        aria-label="雙十格陣加法"
      >
        {drawFrame(6, a, firstHollow, -1)}
        {drawFrame(130, 0, secondHollow, -1)}
      </svg>
    );
  }

  const secondFilled = a - 10;
  const crossInSecond = Math.min(secondFilled, b);
  const crossInFirst = Math.max(0, b - crossInSecond);
  return (
    <svg
      viewBox="0 0 248 60"
      style={{ width: `${Math.round(248 * scale)}px`, height: `${Math.round(60 * scale)}px` }}
      className="mx-auto max-w-full"
      aria-label="雙十格陣減法"
    >
      {drawFrame(6, 10, 0, crossInFirst > 0 ? 10 - crossInFirst : -1)}
      {drawFrame(130, secondFilled, 0, crossInSecond > 0 ? secondFilled - crossInSecond : -1)}
    </svg>
  );
};

const RechendreieckSvg: React.FC<{
  inner: [number, number, number];
  edges: [number, number, number];
  hideInner: [boolean, boolean, boolean];
  hideEdges: [boolean, boolean, boolean];
  showAnswer: boolean;
  fontSizePx: number;
}> = ({ inner, edges, hideInner, hideEdges, showAnswer, fontSizePx }) => {
  const showVal = (val: number, hidden: boolean) =>
    !hidden ? String(val) : showAnswer ? String(val) : '___';
  const scale = Math.max(0.75, Math.min(2.0, fontSizePx / 18));
  const svgW = Math.round(176 * scale);
  const svgH = Math.round(128 * scale);

  return (
    <svg
      viewBox="0 0 180 132"
      style={{ width: `${svgW}px`, height: `${svgH}px` }}
      className="mx-auto max-w-full"
      aria-label="德國計算三角形"
    >
      <polygon points="90,14 28,104 152,104" fill="#ffffff" stroke="#000000" strokeWidth="2" />
      <line x1="90" y1="68" x2="90" y2="104" stroke="#000000" strokeWidth="1.6" />
      <line x1="90" y1="68" x2="59" y2="59" stroke="#000000" strokeWidth="1.6" />
      <line x1="90" y1="68" x2="121" y2="59" stroke="#000000" strokeWidth="1.6" />
      <text x="90" y="50" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {showVal(inner[0], hideInner[0])}
      </text>
      <text x="64" y="92" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {showVal(inner[1], hideInner[1])}
      </text>
      <text x="116" y="92" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {showVal(inner[2], hideInner[2])}
      </text>
      <text x="36" y="52" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {showVal(edges[0], hideEdges[0])}
      </text>
      <text x="144" y="52" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {showVal(edges[1], hideEdges[1])}
      </text>
      <text x="90" y="123" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {showVal(edges[2], hideEdges[2])}
      </text>
    </svg>
  );
};

const LatticeMulSvg: React.FC<{
  a: number;
  b: number;
  answer: number;
  showAnswer: boolean;
  fontSizePx: number;
}> = ({ a, b, answer, showAnswer, fontSizePx }) => {
  const aDigits = String(a).split('').map(Number);
  const bDigits = String(b).split('').map(Number);
  const cols = aDigits.length;
  const rows = bDigits.length;
  const cell = Math.max(30, Math.round(fontSizePx * 1.9));
  const ox = Math.round(cell * 0.65);
  const oy = Math.round(cell * 0.65);
  const w = ox + cols * cell + Math.round(cell * 0.85);
  const h = oy + rows * cell + Math.round(cell * 0.85);
  const headerFont = Math.max(11, Math.round(fontSizePx * 0.72));
  const innerFont = Math.max(9, Math.round(fontSizePx * 0.6));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}px`, height: `${h}px` }} className="mx-auto max-w-full" aria-label="格子乘法">
      {aDigits.map((d, c) => (
        <text key={`la-${c}`} x={ox + c * cell + cell / 2} y={Math.round(oy * 0.72)} textAnchor="middle" fontSize={headerFont} fontWeight="800" fill="#000000">
          {d}
        </text>
      ))}
      {bDigits.map((d, r) => (
        <text key={`lb-${r}`} x={ox + cols * cell + Math.round(cell * 0.42)} y={oy + r * cell + cell / 2 + Math.round(headerFont * 0.35)} textAnchor="middle" fontSize={headerFont} fontWeight="800" fill="#000000">
          {d}
        </text>
      ))}
      {bDigits.map((bd, r) =>
        aDigits.map((ad, c) => {
          const x = ox + c * cell;
          const y = oy + r * cell;
          const prod = ad * bd;
          const tens = Math.floor(prod / 10);
          const ones = prod % 10;
          return (
            <g key={`lc-${r}-${c}`}>
              <rect x={x} y={y} width={cell} height={cell} fill="#ffffff" stroke="#000000" strokeWidth="1.6" />
              <line x1={x} y1={y + cell} x2={x + cell} y2={y} stroke="#000000" strokeWidth="1" />
              {showAnswer && (
                <>
                  <text x={x + Math.round(cell * 0.26)} y={y + Math.round(cell * 0.38)} textAnchor="middle" fontSize={innerFont} fontWeight="700" fill="#000000">
                    {tens}
                  </text>
                  <text x={x + Math.round(cell * 0.74)} y={y + Math.round(cell * 0.86)} textAnchor="middle" fontSize={innerFont} fontWeight="700" fill="#000000">
                    {ones}
                  </text>
                </>
              )}
            </g>
          );
        }),
      )}
      <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={headerFont} fontWeight="800" fill="#000000">
        {showAnswer ? `= ${answer}` : '= ______'}
      </text>
    </svg>
  );
};

const BalanceScaleSvg: React.FC<{
  boxCount: number;
  leftExtra: number;
  rightTotal: number;
  fontSizePx: number;
}> = ({ boxCount, leftExtra, rightTotal, fontSizePx }) => {
  const scale = Math.max(0.8, Math.min(1.65, fontSizePx / 18));
  const leftItems = [
    ...Array<string>(boxCount).fill('□'),
    ...(leftExtra > 0 ? [String(leftExtra)] : []),
  ];
  return (
    <svg
      viewBox="0 0 220 92"
      style={{ width: `${Math.round(220 * scale)}px`, height: `${Math.round(92 * scale)}px` }}
      className="mx-auto max-w-full"
      aria-label="算式天平"
    >
      <polygon points="110,56 96,84 124,84" fill="#ffffff" stroke="#000000" strokeWidth="2" />
      <line x1="22" y1="54" x2="198" y2="54" stroke="#000000" strokeWidth="2.4" />
      <line x1="20" y1="52" x2="96" y2="52" stroke="#000000" strokeWidth="2" />
      <line x1="124" y1="52" x2="200" y2="52" stroke="#000000" strokeWidth="2" />
      {leftItems.map((label, idx) => {
        const w = 22;
        const startX = 58 - (leftItems.length * (w + 3)) / 2 + idx * (w + 3);
        return (
          <g key={`bl-${idx}`}>
            <rect x={startX} y="26" width={w} height="24" rx="2" fill="#ffffff" stroke="#000000" strokeWidth="1.6" />
            <text x={startX + w / 2} y="43" textAnchor="middle" fontSize="12" fontWeight="800" fill="#000000">
              {label}
            </text>
          </g>
        );
      })}
      <rect x="142" y="24" width="40" height="26" rx="3" fill="#ffffff" stroke="#000000" strokeWidth="1.8" />
      <text x="162" y="42" textAnchor="middle" fontSize="13" fontWeight="800" fill="#000000">
        {rightTotal}
      </text>
    </svg>
  );
};

const FractionWallSvg: React.FC<{
  numA: number;
  denA: number;
  numB: number;
  denB: number;
  ask: 'equiv' | 'compare' | 'add';
  showAnswer: boolean;
  fontSizePx: number;
}> = ({ numA, denA, numB, denB, ask, showAnswer, fontSizePx }) => {
  const scale = Math.max(0.85, Math.min(1.9, fontSizePx / 18));
  const barW = 224;
  const ox = 10;
  const drawStrip = (y: number, den: number, shaded: number) => {
    const segW = barW / den;
    const labelSize = den >= 10 ? 9.5 : 11;
    return (
      <g key={`${y}-${den}`}>
        {Array.from({ length: den }, (_, i) => (
          <g key={i}>
            <rect
              x={ox + i * segW}
              y={y}
              width={segW}
              height="26"
              fill={i < shaded ? '#cbd5e1' : '#ffffff'}
              stroke="#000000"
              strokeWidth="1.4"
            />
            <text
              x={ox + i * segW + segW / 2}
              y={y + 17}
              textAnchor="middle"
              fontSize={labelSize}
              fontWeight="800"
              fill="#000000"
            >
              1/{den}
            </text>
          </g>
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 244 94"
      style={{ width: `${Math.round(244 * scale)}px`, height: `${Math.round(94 * scale)}px` }}
      className="mx-auto max-w-full"
      aria-label="分數牆"
    >
      <rect x={ox} y="6" width={barW} height="22" fill="#ffffff" stroke="#000000" strokeWidth="1.5" />
      <text x={ox + barW / 2} y="21" textAnchor="middle" fontSize="12" fontWeight="800" fill="#000000">1</text>
      {drawStrip(32, denA, numA)}
      {drawStrip(62, denB, ask === 'equiv' && !showAnswer ? 0 : numB)}
    </svg>
  );
};

const MagicSquareView: React.FC<
  {
    grid: number[][];
    masked: boolean[][];
    magicSum: number;
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  grid,
  masked,
  magicSum,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const showInput = practiceMode && !showAnswer;
  const cellPx = Math.max(34, Math.round(fontSizePx * 2.0));
  return (
    <div className="mx-auto flex flex-col items-center gap-1 font-mono text-black">
      <div className="text-[11px] font-bold text-black">每線總和 = {magicSum}</div>
      <div
        className="grid border-2 border-black bg-white"
        style={{ gridTemplateColumns: `repeat(3, ${cellPx}px)` }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => {
            const isMasked = masked[r][c];
            const key = `${problemIndex}:ms_${r}_${c}`;
            const userVal = cellAnswers?.[key] ?? '';
            const ok = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, val);
            return (
              <div
                key={`ms-${r}-${c}`}
                style={{ width: `${cellPx}px`, height: `${cellPx}px`, fontSize: `${fontSizePx}px` }}
                className="flex items-center justify-center border border-black font-bold text-black"
              >
                {!isMasked ? (
                  <span>{val}</span>
                ) : showAnswer ? (
                  <span className="font-extrabold text-black">{val}</span>
                ) : showInput ? (
                  <input
                    type="text"
                    inputMode="numeric"
                    data-practice-input="true"
                    value={userVal}
                    onChange={(e) => onCellChange?.(key, e.target.value)}
                    style={{ fontSize: `${fontSizePx}px` }}
                    className={`no-print h-full w-full text-center font-mono font-bold focus:outline-none ${getCellClass(gradeMode, userVal, ok)}`}
                  />
                ) : (
                  ''
                )}
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
};

const BASE10_GRID_STEPS = [1, 2, 3, 4];

const Base10BlocksSvg: React.FC<{
  hundreds: number;
  tens: number;
  ones: number;
  subtractOnes?: number;
  fontSizePx: number;
}> = ({ hundreds, tens, ones, subtractOnes = 0, fontSizePx }) => {
  const scale = Math.max(0.95, Math.min(1.85, fontSizePx / 18));
  let cursorX = 8;
  const elements: React.ReactNode[] = [];
  for (let h = 0; h < hundreds; h += 1) {
    elements.push(
      <g key={`h-${h}`}>
        <rect x={cursorX} y="14" width="76" height="76" fill="#ffffff" stroke="#000000" strokeWidth="1.8" />
        {BASE10_GRID_STEPS.map((g) => (
          <React.Fragment key={g}>
            <line x1={cursorX + g * 15.2} y1="14" x2={cursorX + g * 15.2} y2="90" stroke="#94a3b8" strokeWidth="0.9" />
            <line x1={cursorX} y1={14 + g * 15.2} x2={cursorX + 76} y2={14 + g * 15.2} stroke="#94a3b8" strokeWidth="0.9" />
          </React.Fragment>
        ))}
      </g>,
    );
    cursorX += 84;
  }
  if (hundreds > 0) cursorX += 8;
  for (let t = 0; t < tens; t += 1) {
    elements.push(
      <g key={`t-${t}`}>
        <rect x={cursorX} y="14" width="14" height="76" fill="#ffffff" stroke="#000000" strokeWidth="1.6" />
        {BASE10_GRID_STEPS.map((g) => (
          <line key={g} x1={cursorX} y1={14 + g * 15.2} x2={cursorX + 14} y2={14 + g * 15.2} stroke="#94a3b8" strokeWidth="0.8" />
        ))}
      </g>,
    );
    cursorX += 19;
  }
  if (tens > 0) cursorX += 10;
  for (let o = 0; o < ones; o += 1) {
    const x = cursorX + Math.floor(o / 5) * 19;
    const y = 14 + (o % 5) * 15.5;
    const crossed = o >= ones - subtractOnes;
    elements.push(
      <g key={`o-${o}`}>
        <rect x={x} y={y} width="14" height="13" fill="#ffffff" stroke="#000000" strokeWidth="1.5" />
        {crossed && <line x1={x - 2} y1={y - 2} x2={x + 16} y2={y + 15} stroke="#000000" strokeWidth="2.1" />}
      </g>,
    );
  }
  const onesCols = ones > 0 ? Math.ceil(ones / 5) : 0;
  const svgW = Math.max(180, cursorX + onesCols * 19 + 8);
  return (
    <svg
      viewBox={`0 0 ${svgW} 104`}
      style={{ width: `${Math.round(svgW * scale)}px`, maxWidth: '100%', height: 'auto' }}
      className="mx-auto"
      aria-label="位值積木"
    >
      {elements}
    </svg>
  );
};

const VedicMathBox: React.FC<{
  a: number;
  b: number;
  hintLeft: string;
  hintRight: string;
  answer: number;
  showAnswer: boolean;
  fontSizePx: number;
}> = ({ a, b, hintLeft, hintRight, answer, showAnswer, fontSizePx }) => {
  const hintFontPx = Math.max(11, Math.round(fontSizePx * 0.72));
  return (
    <div className="mx-auto inline-flex flex-col items-start gap-1.5 font-mono text-black">
      <div className="font-bold whitespace-nowrap" style={{ fontSize: `${fontSizePx}px` }}>
        {a} × {b} ={' '}
        {showAnswer ? (
          <span className="font-extrabold text-black">{answer}</span>
        ) : (
          <span className="inline-block w-[3.4em] border-b border-black" />
        )}
      </div>
      <div
        className="flex flex-wrap items-center gap-1.5 font-semibold text-black"
        style={{ fontSize: `${hintFontPx}px` }}
      >
        <span className="whitespace-nowrap rounded border border-black px-1.5 py-0.5">
          {showAnswer ? hintLeft : '前段：_____'}
        </span>
        <span className="whitespace-nowrap rounded border border-black px-1.5 py-0.5">
          {showAnswer ? hintRight : '後段：_____'}
        </span>
      </div>
    </div>
  );
};

export const ExtendedInternationalRenderer: React.FC<ExtendedVisualProps> = ({
  visual,
  showAnswer,
  fontSizePx,
  problemIndex,
  practiceMode,
  cellAnswers,
  gradeMode,
  onCellChange,
}) => {
  if (visual.kind === 'ten-frames') {
    return <TenFramesSvg a={visual.a} b={visual.b} mode={visual.mode} fontSizePx={fontSizePx} />;
  }
  if (visual.kind === 'rechendreieck') {
    return <RechendreieckSvg {...visual} showAnswer={showAnswer} fontSizePx={fontSizePx} />;
  }
  if (visual.kind === 'lattice-mul') {
    return <LatticeMulSvg {...visual} showAnswer={showAnswer} fontSizePx={fontSizePx} />;
  }
  if (visual.kind === 'balance-scale') {
    return (
      <BalanceScaleSvg
        boxCount={visual.boxCount}
        leftExtra={visual.leftExtra}
        rightTotal={visual.rightTotal}
        fontSizePx={fontSizePx}
      />
    );
  }
  if (visual.kind === 'fraction-wall') {
    return <FractionWallSvg {...visual} showAnswer={showAnswer} fontSizePx={fontSizePx} />;
  }
  if (visual.kind === 'magic-square') {
    return (
      <MagicSquareView
        {...visual}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
        problemIndex={problemIndex}
        practiceMode={practiceMode}
        cellAnswers={cellAnswers}
        gradeMode={gradeMode}
        onCellChange={onCellChange}
      />
    );
  }
  if (visual.kind === 'base10-blocks') {
    return <Base10BlocksSvg {...visual} fontSizePx={fontSizePx} />;
  }
  if (visual.kind === 'vedic-math') {
    return <VedicMathBox {...visual} showAnswer={showAnswer} fontSizePx={fontSizePx} />;
  }
  return null;
};
