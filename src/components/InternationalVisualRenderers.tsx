import React from 'react';
import {
  GradeMode,
  isNumericAnswerCorrect,
  shouldShowCellGrade,
} from '../core/practiceGrader';
import { KenKenCage, ProblemVisual } from '../core/tools/toolTypes';

export interface MultiCellPracticeProps {
  problemIndex?: number;
  practiceMode?: boolean;
  cellAnswers?: Record<string, string>;
  gradeMode?: GradeMode;
  onCellChange?: (cellKey: string, value: string) => void;
}

interface InternationalVisualProps extends MultiCellPracticeProps {
  visual: ProblemVisual;
  showAnswer: boolean;
  fontSizePx: number;
}

function getCellInputClass(gradeMode: GradeMode, userVal: string, ok: boolean): string {
  if (!shouldShowCellGrade(gradeMode, userVal)) {
    return 'bg-teal-50/50 text-slate-900 focus:bg-white';
  }
  return ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700';
}

const HundredGridTable: React.FC<
  {
    operator: '+' | '-' | '×';
    colHeaders: number[];
    rowHeaders: number[];
    grid: number[][];
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  operator,
  colHeaders,
  rowHeaders,
  grid,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const isCompact = colHeaders.length === 10;
  const textPx = isCompact ? Math.max(11, Math.round(fontSizePx * 0.72)) : Math.max(14, fontSizePx);
  const cellH = Math.max(28, Math.round(textPx * 2.1));
  const cellW = Math.max(36, Math.round(textPx * 2.7));
  const cellStyle: React.CSSProperties = {
    height: `${cellH}px`,
    width: `${cellW}px`,
    fontSize: `${textPx}px`,
  };
  const showInput = practiceMode && !showAnswer;

  return (
    <table className="mx-auto border-collapse font-mono font-bold text-slate-900">
      <thead>
        <tr>
          <th style={cellStyle} className="border-2 border-slate-800 bg-teal-50 text-teal-900">
            {operator}
          </th>
          {colHeaders.map((c, idx) => (
            <th key={`hc-${idx}`} style={cellStyle} className="border-2 border-slate-800 bg-slate-100">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rowHeaders.map((r, rIdx) => (
          <tr key={`hr-${rIdx}`}>
            <th style={cellStyle} className="border-2 border-slate-800 bg-slate-100">
              {r}
            </th>
            {grid[rIdx].map((val, cIdx) => {
              const key = `${problemIndex}:hg_${rIdx}_${cIdx}`;
              const userVal = cellAnswers?.[key] ?? '';
              const ok = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, val);

              return (
                <td
                  key={`cell-${rIdx}-${cIdx}`}
                  style={cellStyle}
                  className={`border border-slate-400 p-0 text-center ${
                    showAnswer ? 'text-rose-600' : ''
                  }`}
                >
                  {showAnswer ? (
                    val
                  ) : showInput ? (
                    <input
                      type="text"
                      inputMode="numeric"
                      data-practice-input="true"
                      aria-label={`百格第 ${rIdx + 1} 列第 ${cIdx + 1} 欄`}
                      value={userVal}
                      onChange={(e) => onCellChange?.(key, e.target.value)}
                      style={{ fontSize: `${textPx}px` }}
                      className={`no-print h-full w-full text-center font-mono font-bold focus:outline-none ${getCellInputClass(gradeMode, userVal, ok)}`}
                    />
                  ) : (
                    ''
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const CherryDecompView: React.FC<
  {
    operator: '+' | '-';
    a: number;
    b: number;
    splitTarget: 'a' | 'b';
    part1: number;
    part2: number;
    answer: number;
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  operator,
  a,
  b,
  splitTarget,
  part1,
  part2,
  answer,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const showInput = practiceMode && !showAnswer;
  const kP1 = `${problemIndex}:cd_p1`;
  const kP2 = `${problemIndex}:cd_p2`;
  const kAns = `${problemIndex}:cd_ans`;
  const vP1 = cellAnswers?.[kP1] ?? '';
  const vP2 = cellAnswers?.[kP2] ?? '';
  const vAns = cellAnswers?.[kAns] ?? '';
  const okP1 = gradeMode !== 'none' && isNumericAnswerCorrect(vP1, part1);
  const okP2 = gradeMode !== 'none' && isNumericAnswerCorrect(vP2, part2);
  const okAns = gradeMode !== 'none' && isNumericAnswerCorrect(vAns, answer);

  const circleSize = Math.max(28, Math.round(fontSizePx * 1.75));
  const circleFont = Math.max(12, Math.round(fontSizePx * 0.8));

  const renderBranch = () => (
    <div className="mt-1 flex flex-col items-center">
      <svg viewBox="0 0 70 18" className="h-4 w-16" aria-hidden="true">
        <line x1="33" y1="0" x2="14" y2="18" stroke="#0f766e" strokeWidth="2" />
        <line x1="37" y1="0" x2="56" y2="18" stroke="#0f766e" strokeWidth="2" />
      </svg>
      <div className="flex items-center gap-2">
        {[
          { key: kP1, val: vP1, expected: part1, ok: okP1, step: 0 },
          { key: kP2, val: vP2, expected: part2, ok: okP2, step: 1 },
        ].map((item) => (
          <div
            key={item.key}
            style={{ width: `${circleSize}px`, height: `${circleSize}px`, fontSize: `${circleFont}px` }}
            className="flex items-center justify-center overflow-hidden rounded-full border-2 border-teal-700 bg-white font-mono font-bold"
          >
            {showAnswer ? (
              <span className="text-rose-600">{item.expected}</span>
            ) : showInput ? (
              <input
                type="text"
                inputMode="numeric"
                data-practice-input="true"
                data-practice-order={problemIndex * 10 + item.step}
                value={item.val}
                onChange={(e) => onCellChange?.(item.key, e.target.value)}
                style={{ fontSize: `${circleFont}px` }}
                className={`no-print h-full w-full text-center font-mono font-bold focus:outline-none ${getCellInputClass(gradeMode, item.val, item.ok)}`}
              />
            ) : (
              ''
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="mx-auto inline-flex flex-col items-center py-1 font-mono font-bold text-slate-900">
      <div className="flex items-start gap-1.5" style={{ fontSize: `${fontSizePx}px` }}>
        <div className="flex flex-col items-center">
          <span>{a}</span>
          {splitTarget === 'a' && renderBranch()}
        </div>
        <span>{operator}</span>
        <div className="flex flex-col items-center">
          <span>{b}</span>
          {splitTarget === 'b' && renderBranch()}
        </div>
        <span>=</span>
        {showAnswer ? (
          <span className="min-w-9 border-b-2 border-slate-500 text-center text-rose-600">
            {answer}
          </span>
        ) : showInput ? (
          <input
            type="text"
            inputMode="numeric"
            data-practice-input="true"
            data-practice-order={problemIndex * 10 + 2}
            value={vAns}
            onChange={(e) => onCellChange?.(kAns, e.target.value)}
            placeholder="?"
            style={{
              width: `${Math.max(40, Math.round(fontSizePx * 2.4))}px`,
              height: `${Math.max(28, Math.round(fontSizePx * 1.55))}px`,
              fontSize: `${fontSizePx}px`,
            }}
            className={`no-print rounded border-2 border-teal-500 text-center font-mono font-bold focus:outline-none ${getCellInputClass(gradeMode, vAns, okAns)}`}
          />
        ) : (
          <span className="inline-block h-6 w-10 border-b-2 border-slate-500" />
        )}
      </div>
      {showInput && gradeMode === 'full' && (!okP1 || !okP2 || !okAns) && (
        <div className="no-print mt-1 text-[11px] font-sans font-bold text-rose-600">
          正解：拆成 {part1}、{part2}，答 {answer}
        </div>
      )}
    </div>
  );
};

const NumberBondsView: React.FC<
  {
    whole: number;
    left: number;
    right: number;
    missing: 'whole' | 'left' | 'right';
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  whole,
  left,
  right,
  missing,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const showInput = practiceMode && !showAnswer;
  const key = `${problemIndex}:nb_val`;
  const userVal = cellAnswers?.[key] ?? '';
  const expected = missing === 'whole' ? whole : missing === 'left' ? left : right;
  const ok = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, expected);
  const circleSize = Math.max(36, Math.round(fontSizePx * 2.15));

  const renderCircle = (val: number, isMissing: boolean, isTop: boolean) => (
    <div
      style={{ width: `${circleSize}px`, height: `${circleSize}px`, fontSize: `${fontSizePx}px` }}
      className={`flex items-center justify-center overflow-hidden rounded-full border-2 font-mono font-extrabold ${
        isTop ? 'border-teal-700 bg-teal-50' : 'border-slate-700 bg-white'
      }`}
    >
      {!isMissing ? (
        <span>{val}</span>
      ) : showAnswer ? (
        <span className="text-rose-600">{val}</span>
      ) : showInput ? (
        <input
          type="text"
          inputMode="numeric"
          data-practice-input="true"
          value={userVal}
          onChange={(e) => onCellChange?.(key, e.target.value)}
          placeholder="?"
          style={{ fontSize: `${fontSizePx}px` }}
          className={`no-print h-full w-full text-center font-mono font-extrabold focus:outline-none ${getCellInputClass(gradeMode, userVal, ok)}`}
        />
      ) : (
        ''
      )}
    </div>
  );

  return (
    <div className="mx-auto flex flex-col items-center py-1">
      {renderCircle(whole, missing === 'whole', true)}
      <svg viewBox="0 0 90 20" className="h-5 w-24" aria-hidden="true">
        <line x1="43" y1="0" x2="18" y2="20" stroke="#334155" strokeWidth="2" />
        <line x1="47" y1="0" x2="72" y2="20" stroke="#334155" strokeWidth="2" />
      </svg>
      <div className="flex items-center gap-6">
        {renderCircle(left, missing === 'left', false)}
        {renderCircle(right, missing === 'right', false)}
      </div>
      {showInput && gradeMode === 'full' && !ok && (
        <div className="no-print mt-1 text-xs font-bold text-rose-600">正解：{expected}</div>
      )}
    </div>
  );
};

const BarModelSvg: React.FC<{
  partALabel: string;
  partBLabel: string;
  partAVal: number;
  partBVal: number;
  totalVal: number;
  ask: 'total' | 'partB' | 'diff';
  showAnswer: boolean;
}> = ({ partALabel, partBLabel, partAVal, partBVal, totalVal, ask, showAnswer }) => {
  const ratioA = Math.max(0.25, Math.min(0.75, partAVal / Math.max(1, totalVal)));
  const totalW = 210;
  const wA = Math.round(totalW * ratioA);
  const wB = totalW - wA;

  return (
    <svg viewBox="0 0 240 82" className="mx-auto h-20 w-60" aria-label="條狀圖解">
      <text x="120" y="14" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
        總數：{ask === 'total' ? (showAnswer ? totalVal : '?') : totalVal}
      </text>
      <path d="M15 24 L15 19 L225 19 L225 24" fill="none" stroke="#475569" strokeWidth="1.4" />
      <rect x="15" y="28" width={wA} height="30" fill="#ccfbf1" stroke="#0f172a" strokeWidth="1.6" />
      <rect x={15 + wA} y="28" width={wB} height="30" fill="#fef3c7" stroke="#0f172a" strokeWidth="1.6" />
      <text x={15 + wA / 2} y="47" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
        {partALabel} {partAVal}
      </text>
      <text
        x={15 + wA + wB / 2}
        y="47"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={ask === 'partB' && showAnswer ? '#e11d48' : '#0f172a'}
      >
        {partBLabel} {ask === 'partB' ? (showAnswer ? partBVal : '?') : partBVal}
      </text>
      {ask === 'diff' && (
        <text x="120" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e11d48">
          相差：{showAnswer ? Math.abs(partBVal - partAVal) : '____'}
        </text>
      )}
    </svg>
  );
};

const AreaModelBox: React.FC<
  {
    aParts: number[];
    bParts: number[];
    cells: number[][];
    answer: number;
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  aParts,
  bParts,
  cells,
  answer,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const showInput = practiceMode && !showAnswer;
  const sumKey = `${problemIndex}:am_sum`;
  const sumVal = cellAnswers?.[sumKey] ?? '';
  const sumOk = gradeMode !== 'none' && isNumericAnswerCorrect(sumVal, answer);
  const cellH = Math.max(34, Math.round(fontSizePx * 2.1));
  const cellW = Math.max(54, Math.round(fontSizePx * 3.4));

  return (
    <div
      className="mx-auto inline-flex flex-col items-center gap-1.5 font-mono font-bold"
      style={{ fontSize: `${fontSizePx}px` }}
    >
      <table className="border-collapse">
        <thead>
          <tr>
            <th className="pr-2 text-xs text-slate-400">×</th>
            {aParts.map((ap, i) => (
              <th key={`ap-${i}`} className="px-2 pb-1 text-center text-teal-800">
                {ap}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bParts.map((bp, r) => (
            <tr key={`bp-${r}`}>
              <th className="pr-2 text-right text-teal-800">{bp}</th>
              {cells[r].map((val, c) => {
                const key = `${problemIndex}:am_${r}_${c}`;
                const userVal = cellAnswers?.[key] ?? '';
                const ok = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, val);
                return (
                  <td
                    key={`am-${r}-${c}`}
                    style={{ height: `${cellH}px`, width: `${cellW}px` }}
                    className="border-2 border-slate-700 bg-white p-0 text-center text-rose-600"
                  >
                    {showAnswer ? (
                      val
                    ) : showInput ? (
                      <input
                        type="text"
                        inputMode="numeric"
                        data-practice-input="true"
                        aria-label={`面積盒第 ${r + 1} 列第 ${c + 1} 格`}
                        value={userVal}
                        onChange={(e) => onCellChange?.(key, e.target.value)}
                        placeholder="?"
                        style={{ fontSize: `${fontSizePx}px` }}
                        className={`no-print h-full w-full text-center font-mono font-bold focus:outline-none ${getCellInputClass(gradeMode, userVal, ok)}`}
                      />
                    ) : (
                      ''
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center gap-1.5 text-slate-700" style={{ fontSize: `${Math.max(13, Math.round(fontSizePx * 0.85))}px` }}>
        <span>總和 =</span>
        {showAnswer ? (
          <span className="font-extrabold text-rose-600">{answer}</span>
        ) : showInput ? (
          <>
            <input
              type="text"
              inputMode="numeric"
              data-practice-input="true"
              aria-label="面積模型總和"
              value={sumVal}
              onChange={(e) => onCellChange?.(sumKey, e.target.value)}
              placeholder="總和"
              style={{
                width: `${Math.max(68, Math.round(fontSizePx * 4.2))}px`,
                fontSize: `${fontSizePx}px`,
              }}
              className={`no-print rounded border-2 border-teal-500 px-1.5 py-0.5 text-center font-mono font-bold focus:outline-none ${getCellInputClass(gradeMode, sumVal, sumOk)}`}
            />
            {gradeMode === 'full' && !sumOk && (
              <span className="no-print text-xs font-bold text-rose-600">正解 {answer}</span>
            )}
          </>
        ) : (
          <span className="inline-block w-16 border-b border-slate-400" />
        )}
      </div>
    </div>
  );
};

const NumberLineSvg: React.FC<{
  start: number;
  hops: number[];
  end: number;
  operator: '+' | '-';
  showAnswer: boolean;
}> = ({ start, hops, end, operator, showAnswer }) => {
  const steps = hops.length;
  const x0 = 22;
  const xEnd = 218;
  const seg = (xEnd - x0) / steps;
  const isAdd = operator === '+';

  return (
    <svg viewBox="0 0 240 76" className="mx-auto h-20 w-60" aria-label="數線跳躍圖">
      <line x1="12" y1="54" x2="228" y2="54" stroke="#0f172a" strokeWidth="2" />
      {hops.map((hop, idx) => {
        const leftX = x0 + idx * seg;
        const rightX = leftX + seg;
        const midX = (leftX + rightX) / 2;
        return (
          <g key={`hop-${idx}`}>
            <path
              d={`M ${leftX} 54 Q ${midX} 16 ${rightX} 54`}
              fill="none"
              stroke="#0f766e"
              strokeWidth="1.8"
            />
            <text x={midX} y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f766e">
              {operator}
              {hop}
            </text>
            <circle cx={leftX} cy="54" r="2.8" fill="#0f172a" />
          </g>
        );
      })}
      <circle cx={xEnd} cy="54" r="2.8" fill="#0f172a" />
      <text x={isAdd ? x0 : xEnd} y="70" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
        {start}
      </text>
      <text
        x={isAdd ? xEnd : x0}
        y="70"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={showAnswer ? '#e11d48' : '#64748b'}
      >
        {showAnswer ? end : '?'}
      </text>
    </svg>
  );
};

const KenKenGridView: React.FC<
  {
    size: number;
    cages: KenKenCage[];
    solution: number[][];
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  size,
  cages,
  solution,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const showInput = practiceMode && !showAnswer;
  const cellPx = Math.max(38, Math.round(fontSizePx * 2.2));
  const labelPx = Math.max(9, Math.round(fontSizePx * 0.48));
  const cageIdByCell = Array.from({ length: size }, () => Array<number>(size).fill(-1));
  const labelMap = new Map<string, string>();

  cages.forEach((cage, idx) => {
    cage.cells.forEach(([r, c]) => {
      cageIdByCell[r][c] = idx;
    });
    const [topR, topC] = cage.cells[0];
    labelMap.set(`${topR},${topC}`, `${cage.target}${cage.operator}`);
  });

  return (
    <div
      className="mx-auto grid w-fit border border-slate-900 bg-white font-mono"
      style={{ gridTemplateColumns: `repeat(${size}, ${cellPx}px)` }}
    >
      {Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          const id = cageIdByCell[r][c];
          const topThick = r === 0 || cageIdByCell[r - 1][c] !== id;
          const leftThick = c === 0 || cageIdByCell[r][c - 1] !== id;
          const bottomThick = r === size - 1 || cageIdByCell[r + 1][c] !== id;
          const rightThick = c === size - 1 || cageIdByCell[r][c + 1] !== id;
          const label = labelMap.get(`${r},${c}`);
          const key = `${problemIndex}:kk_${r}_${c}`;
          const userVal = cellAnswers?.[key] ?? '';
          const ok = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, solution[r][c]);

          return (
            <div
              key={`kk-${r}-${c}`}
              style={{ height: `${cellPx}px`, width: `${cellPx}px` }}
              className={`relative flex items-center justify-center border border-slate-300 ${
                topThick ? 'border-t-2 border-t-slate-900' : ''
              } ${leftThick ? 'border-l-2 border-l-slate-900' : ''} ${
                bottomThick ? 'border-b-2 border-b-slate-900' : ''
              } ${rightThick ? 'border-r-2 border-r-slate-900' : ''}`}
            >
              {label && (
                <span
                  style={{ fontSize: `${labelPx}px` }}
                  className="pointer-events-none absolute top-0.5 left-1 font-bold leading-none text-teal-800"
                >
                  {label}
                </span>
              )}
              {showAnswer ? (
                <span style={{ fontSize: `${fontSizePx}px` }} className="pt-2 font-extrabold text-rose-600">
                  {solution[r][c]}
                </span>
              ) : showInput ? (
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  data-practice-input="true"
                  aria-label={`方陣第 ${r + 1} 列第 ${c + 1} 欄`}
                  value={userVal}
                  onChange={(e) => onCellChange?.(key, e.target.value)}
                  style={{ fontSize: `${fontSizePx}px` }}
                  className={`no-print h-full w-full pt-2 text-center font-mono font-extrabold focus:outline-none ${getCellInputClass(gradeMode, userVal, ok)}`}
                />
              ) : null}
            </div>
          );
        }),
      )}
    </div>
  );
};

const NumberPyramidView: React.FC<
  {
    rows: number[][];
    masked: boolean[][];
    showAnswer: boolean;
    fontSizePx: number;
  } & MultiCellPracticeProps
> = ({
  rows,
  masked,
  showAnswer,
  fontSizePx,
  problemIndex = 1,
  practiceMode = false,
  cellAnswers,
  gradeMode = 'none',
  onCellChange,
}) => {
  const showInput = practiceMode && !showAnswer;
  const isTopDownReverse = masked[0]?.[0] === false;
  const brickH = Math.max(30, Math.round(fontSizePx * 1.9));
  const brickW = Math.max(44, Math.round(fontSizePx * 2.75));
  const hintPx = Math.max(9, Math.round(fontSizePx * 0.52));

  return (
    <div className="mx-auto flex flex-col items-center py-1 font-mono">
      {rows.map((row, rIdx) => (
        <div key={`np-row-${rIdx}`} className="flex justify-center">
          {row.map((val, cIdx) => {
            const isMasked = masked[rIdx][cIdx];
            const key = `${problemIndex}:p_${rIdx}_${cIdx}`;
            const userVal = cellAnswers?.[key] ?? '';
            const ok = gradeMode !== 'none' && isNumericAnswerCorrect(userVal, val);
            /* Reverse puzzle solves top-down; standard addition solves bottom-up */
            const rowPriority = isTopDownReverse ? rIdx : rows.length - 1 - rIdx;
            const practiceOrder = problemIndex * 100 + rowPriority * 10 + cIdx;

            return (
              <div
                key={`np-${rIdx}-${cIdx}`}
                style={{
                  height: `${brickH}px`,
                  width: `${brickW}px`,
                  fontSize: `${fontSizePx}px`,
                }}
                className={`relative -mt-[1.5px] -ml-[1.5px] flex items-center justify-center border-[1.5px] border-slate-800 font-bold ${
                  isMasked ? 'bg-white' : 'bg-slate-100 text-slate-900'
                }`}
              >
                {!isMasked ? (
                  <span>{val}</span>
                ) : showAnswer ? (
                  <span className="text-rose-600">{val}</span>
                ) : showInput ? (
                  <>
                    <input
                      type="text"
                      inputMode="numeric"
                      data-practice-input="true"
                      data-practice-order={practiceOrder}
                      aria-label={`金字塔第 ${rIdx + 1} 層第 ${cIdx + 1} 格`}
                      value={userVal}
                      onChange={(e) => onCellChange?.(key, e.target.value)}
                      style={{ fontSize: `${fontSizePx}px` }}
                      className={`no-print h-full w-full text-center font-mono font-bold focus:outline-none ${getCellInputClass(gradeMode, userVal, ok)}`}
                    />
                    {gradeMode === 'full' && !ok && (
                      <span
                        style={{ fontSize: `${hintPx}px` }}
                        className="no-print pointer-events-none absolute right-0.5 bottom-0 font-bold leading-none text-rose-600"
                      >
                        {val}
                      </span>
                    )}
                  </>
                ) : (
                  ''
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const InternationalVisualRenderer: React.FC<InternationalVisualProps> = ({
  visual,
  showAnswer,
  fontSizePx,
  problemIndex,
  practiceMode,
  cellAnswers,
  gradeMode,
  onCellChange,
}) => {
  const practiceProps: MultiCellPracticeProps = {
    problemIndex,
    practiceMode,
    cellAnswers,
    gradeMode,
    onCellChange,
  };

  if (visual.kind === 'hundred-grid') {
    return (
      <HundredGridTable
        {...visual}
        {...practiceProps}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
      />
    );
  }
  if (visual.kind === 'cherry-decomp') {
    return (
      <CherryDecompView
        {...visual}
        {...practiceProps}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
      />
    );
  }
  if (visual.kind === 'number-bonds') {
    return (
      <NumberBondsView
        {...visual}
        {...practiceProps}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
      />
    );
  }
  if (visual.kind === 'bar-model') {
    return <BarModelSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'area-model') {
    return (
      <AreaModelBox
        {...visual}
        {...practiceProps}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
      />
    );
  }
  if (visual.kind === 'number-line') {
    return <NumberLineSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'kenken') {
    return (
      <KenKenGridView
        {...visual}
        {...practiceProps}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
      />
    );
  }
  if (visual.kind === 'number-pyramid') {
    return (
      <NumberPyramidView
        {...visual}
        {...practiceProps}
        showAnswer={showAnswer}
        fontSizePx={fontSizePx}
      />
    );
  }
  return null;
};
