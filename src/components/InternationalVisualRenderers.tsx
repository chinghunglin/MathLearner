import React, { useState } from 'react';
import { KenKenCage, ProblemVisual } from '../core/tools/toolTypes';

interface InternationalVisualProps {
  visual: ProblemVisual;
  showAnswer: boolean;
  fontSizePx: number;
}

const HundredGridTable: React.FC<{
  operator: '+' | '-' | '×';
  colHeaders: number[];
  rowHeaders: number[];
  grid: number[][];
  showAnswer: boolean;
}> = ({ operator, colHeaders, rowHeaders, grid, showAnswer }) => {
  const [interactive, setInteractive] = useState<boolean>(false);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<boolean>(false);

  const isCompact = colHeaders.length === 10;
  const cellCls = isCompact ? 'h-8 w-10 text-xs' : 'h-11 w-14 text-base';
  const totalCells = rowHeaders.length * colHeaders.length;
  const correctCells = checked
    ? grid.reduce(
        (acc, row, rIdx) =>
          acc +
          row.filter((val, cIdx) => (inputs[`${rIdx}-${cIdx}`] ?? '').trim() === String(val)).length,
        0,
      )
    : 0;

  return (
    <div className="space-y-2">
      {!showAnswer && (
        <div className="no-print flex flex-wrap items-center justify-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setInteractive((prev) => !prev);
              setChecked(false);
            }}
            className={`cursor-pointer rounded-lg px-3 py-1 font-bold ${
              interactive
                ? 'bg-teal-700 text-white'
                : 'bg-teal-50 text-teal-800 ring-1 ring-teal-300'
            }`}
          >
            {interactive ? '關閉本表線上填寫' : '開啟本表線上填寫'}
          </button>
          {interactive && (
            <>
              <button
                type="button"
                onClick={() => setChecked(true)}
                className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
              >
                批改本表
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputs({});
                  setChecked(false);
                }}
                className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1 font-bold text-slate-700"
              >
                清除
              </button>
              {checked && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-extrabold text-amber-900">
                  答對 {correctCells} / {totalCells} 格
                </span>
              )}
            </>
          )}
        </div>
      )}

      <table className="mx-auto border-collapse font-mono font-bold text-slate-900">
        <thead>
          <tr>
            <th className={`${cellCls} border-2 border-slate-800 bg-teal-50 text-teal-900`}>
              {operator}
            </th>
            {colHeaders.map((c, idx) => (
              <th key={`hc-${idx}`} className={`${cellCls} border-2 border-slate-800 bg-slate-100`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowHeaders.map((r, rIdx) => (
            <tr key={`hr-${rIdx}`}>
              <th className={`${cellCls} border-2 border-slate-800 bg-slate-100`}>{r}</th>
              {grid[rIdx].map((val, cIdx) => {
                const key = `${rIdx}-${cIdx}`;
                const userVal = inputs[key] ?? '';
                const ok = checked && userVal.trim() === String(val);
                const cellBg =
                  !interactive || !checked
                    ? ''
                    : ok
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700';

                return (
                  <td
                    key={`cell-${rIdx}-${cIdx}`}
                    className={`${cellCls} border border-slate-400 text-center ${
                      showAnswer ? 'text-rose-600' : cellBg
                    }`}
                  >
                    {showAnswer ? (
                      val
                    ) : interactive ? (
                      <input
                        type="text"
                        inputMode="numeric"
                        value={userVal}
                        onChange={(e) => {
                          setInputs((prev) => ({ ...prev, [key]: e.target.value }));
                          if (checked) setChecked(false);
                        }}
                        className="no-print h-full w-full bg-transparent text-center font-mono font-bold focus:bg-teal-50 focus:outline-none"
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
    </div>
  );
};

const CherryDecompSvg: React.FC<{
  operator: '+' | '-';
  a: number;
  b: number;
  splitTarget: 'a' | 'b';
  part1: number;
  part2: number;
  answer: number;
  showAnswer: boolean;
}> = ({ operator, a, b, splitTarget, part1, part2, answer, showAnswer }) => {
  const cx = splitTarget === 'a' ? 42 : 104;
  return (
    <svg viewBox="0 0 190 96" className="mx-auto h-24 w-48" aria-label="櫻桃分解圖">
      <text x="42" y="26" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">
        {a}
      </text>
      <text x="73" y="26" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">
        {operator}
      </text>
      <text x="104" y="26" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">
        {b}
      </text>
      <text x="132" y="26" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">
        =
      </text>
      <line x1="146" y1="30" x2="180" y2="30" stroke="#475569" strokeWidth="1.8" />
      {showAnswer && (
        <text x="163" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#e11d48">
          {answer}
        </text>
      )}
      <line x1={cx - 4} y1="33" x2={cx - 24} y2="62" stroke="#0f766e" strokeWidth="1.8" />
      <line x1={cx + 4} y1="33" x2={cx + 24} y2="62" stroke="#0f766e" strokeWidth="1.8" />
      <circle cx={cx - 24} cy="72" r="14" fill="#ffffff" stroke="#0f766e" strokeWidth="1.8" />
      <circle cx={cx + 24} cy="72" r="14" fill="#ffffff" stroke="#0f766e" strokeWidth="1.8" />
      {showAnswer && (
        <>
          <text x={cx - 24} y="77" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e11d48">
            {part1}
          </text>
          <text x={cx + 24} y="77" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e11d48">
            {part2}
          </text>
        </>
      )}
    </svg>
  );
};

const NumberBondsSvg: React.FC<{
  whole: number;
  left: number;
  right: number;
  missing: 'whole' | 'left' | 'right';
  showAnswer: boolean;
}> = ({ whole, left, right, missing, showAnswer }) => {
  const renderVal = (val: number, isMissing: boolean) => {
    if (!isMissing) return { text: String(val), color: '#0f172a' };
    return showAnswer ? { text: String(val), color: '#e11d48' } : { text: '', color: '#0f172a' };
  };
  const top = renderVal(whole, missing === 'whole');
  const l = renderVal(left, missing === 'left');
  const r = renderVal(right, missing === 'right');

  return (
    <svg viewBox="0 0 140 95" className="mx-auto h-24 w-36" aria-label="數字鍵結圖">
      <line x1="70" y1="24" x2="34" y2="70" stroke="#334155" strokeWidth="2" />
      <line x1="70" y1="24" x2="106" y2="70" stroke="#334155" strokeWidth="2" />
      <circle cx="70" cy="24" r="18" fill="#f0fdfa" stroke="#0f766e" strokeWidth="2.2" />
      <circle cx="34" cy="70" r="17" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <circle cx="106" cy="70" r="17" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <text x="70" y="29" textAnchor="middle" fontSize="15" fontWeight="800" fill={top.color}>
        {top.text}
      </text>
      <text x="34" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fill={l.color}>
        {l.text}
      </text>
      <text x="106" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fill={r.color}>
        {r.text}
      </text>
    </svg>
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

const AreaModelBox: React.FC<{
  aParts: number[];
  bParts: number[];
  cells: number[][];
  answer: number;
  showAnswer: boolean;
}> = ({ aParts, bParts, cells, answer, showAnswer }) => (
  <div className="mx-auto inline-flex flex-col items-center gap-1.5 font-mono text-sm font-bold">
    <table className="border-collapse">
      <thead>
        <tr>
          <th className="h-7 w-10 text-xs text-slate-400">×</th>
          {aParts.map((ap, i) => (
            <th key={`ap-${i}`} className="h-7 min-w-14 px-2 text-center text-teal-800">
              {ap}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {bParts.map((bp, r) => (
          <tr key={`bp-${r}`}>
            <th className="h-10 pr-2 text-right text-teal-800">{bp}</th>
            {cells[r].map((val, c) => (
              <td
                key={`am-${r}-${c}`}
                className="h-10 min-w-14 border-2 border-slate-700 bg-white px-2 text-center text-rose-600"
              >
                {showAnswer ? val : ''}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <div className="text-xs text-slate-700">
      總和 ={' '}
      {showAnswer ? (
        <span className="font-extrabold text-rose-600">{answer}</span>
      ) : (
        <span className="inline-block w-16 border-b border-slate-400" />
      )}
    </div>
  </div>
);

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

const KenKenGridSvg: React.FC<{
  size: number;
  cages: KenKenCage[];
  solution: number[][];
  showAnswer: boolean;
}> = ({ size, cages, solution, showAnswer }) => {
  const cell = 36;
  const pad = 6;
  const dim = size * cell + pad * 2;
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
    <svg viewBox={`0 0 ${dim} ${dim}`} className="mx-auto h-36 w-36" aria-label="KenKen 算術方陣">
      {Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          const x = pad + c * cell;
          const y = pad + r * cell;
          const id = cageIdByCell[r][c];
          const topThick = r === 0 || cageIdByCell[r - 1][c] !== id;
          const leftThick = c === 0 || cageIdByCell[r][c - 1] !== id;
          const bottomThick = r === size - 1 || cageIdByCell[r + 1][c] !== id;
          const rightThick = c === size - 1 || cageIdByCell[r][c + 1] !== id;
          const label = labelMap.get(`${r},${c}`);
          return (
            <g key={`kk-${r}-${c}`}>
              <rect x={x} y={y} width={cell} height={cell} fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.8" />
              {topThick && <line x1={x} y1={y} x2={x + cell} y2={y} stroke="#0f172a" strokeWidth="2.4" />}
              {leftThick && <line x1={x} y1={y} x2={x} y2={y + cell} stroke="#0f172a" strokeWidth="2.4" />}
              {bottomThick && (
                <line x1={x} y1={y + cell} x2={x + cell} y2={y + cell} stroke="#0f172a" strokeWidth="2.4" />
              )}
              {rightThick && (
                <line x1={x + cell} y1={y} x2={x + cell} y2={y + cell} stroke="#0f172a" strokeWidth="2.4" />
              )}
              {label && (
                <text x={x + 3} y={y + 10} fontSize="8.5" fontWeight="700" fill="#0f766e">
                  {label}
                </text>
              )}
              {showAnswer && (
                <text
                  x={x + cell / 2}
                  y={y + cell / 2 + 6}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fill="#e11d48"
                >
                  {solution[r][c]}
                </text>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
};

const NumberPyramidSvg: React.FC<{
  rows: number[][];
  masked: boolean[][];
  showAnswer: boolean;
}> = ({ rows, masked, showAnswer }) => {
  const cellW = 36;
  const cellH = 24;
  const totalCols = rows[rows.length - 1].length;
  const width = totalCols * cellW + 12;
  const height = rows.length * cellH + 12;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-28 w-44" aria-label="算式金字塔">
      {rows.map((row, rIdx) => {
        const offsetX = ((totalCols - row.length) * cellW) / 2 + 6;
        const y = rIdx * cellH + 6;
        return row.map((val, cIdx) => {
          const x = offsetX + cIdx * cellW;
          const isMasked = masked[rIdx][cIdx];
          return (
            <g key={`np-${rIdx}-${cIdx}`}>
              <rect
                x={x}
                y={y}
                width={cellW}
                height={cellH}
                fill={isMasked ? '#ffffff' : '#f1f5f9'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {(!isMasked || showAnswer) && (
                <text
                  x={x + cellW / 2}
                  y={y + cellH / 2 + 4.5}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={isMasked ? '#e11d48' : '#0f172a'}
                >
                  {val}
                </text>
              )}
            </g>
          );
        });
      })}
    </svg>
  );
};

export const InternationalVisualRenderer: React.FC<InternationalVisualProps> = ({
  visual,
  showAnswer,
}) => {
  if (visual.kind === 'hundred-grid') {
    return <HundredGridTable {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'cherry-decomp') {
    return <CherryDecompSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'number-bonds') {
    return <NumberBondsSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'bar-model') {
    return <BarModelSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'area-model') {
    return <AreaModelBox {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'number-line') {
    return <NumberLineSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'kenken') {
    return <KenKenGridSvg {...visual} showAnswer={showAnswer} />;
  }
  if (visual.kind === 'number-pyramid') {
    return <NumberPyramidSvg {...visual} showAnswer={showAnswer} />;
  }
  return null;
};
