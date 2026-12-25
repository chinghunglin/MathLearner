import React from 'react';

interface GuideStepDiagramProps {
  toolId: string;
  stepIndex: number;
}

const HundredGridStepSvg: React.FC<{ step: number }> = ({ step }) => (
  <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="百格計算步驟圖解">
    <rect x="10" y="10" width="38" height="28" fill={step === 0 ? '#fde68a' : '#ccfbf1'} stroke="#0f172a" strokeWidth="1.8" />
    <text x="29" y="29" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f766e">+</text>
    {[5, 8, 3, 6].map((n, i) => (
      <g key={n}>
        <rect x={48 + i * 38} y="10" width="38" height="28" fill={step === 1 && i === 0 ? '#fde68a' : '#f1f5f9'} stroke="#0f172a" strokeWidth="1.5" />
        <text x={67 + i * 38} y="29" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">{n}</text>
      </g>
    ))}
    <rect x="10" y="38" width="38" height="28" fill={step === 1 ? '#fde68a' : '#f1f5f9'} stroke="#0f172a" strokeWidth="1.5" />
    <text x="29" y="57" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">7</text>
    {[12, 15, 10, 13].map((val, i) => (
      <g key={val}>
        <rect
          x={48 + i * 38}
          y="38"
          width="38"
          height="28"
          fill={step === 1 && i === 0 ? '#ffe4e6' : '#ffffff'}
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        {(step === 2 || (step === 1 && i === 0)) && (
          <text x={67 + i * 38} y="57" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">
            {val}
          </text>
        )}
      </g>
    ))}
    {step === 0 && (
      <text x="105" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">
        ① 先確認左上角是「+」號
      </text>
    )}
    {step === 1 && (
      <text x="105" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e11d48">
        ② 左 7 + 上 5 = 12 填入交叉格
      </text>
    )}
    {step === 2 && (
      <text x="105" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
        ③ 依序填滿整列並記錄計時：01分25秒
      </text>
    )}
  </svg>
);

const CherryStepSvg: React.FC<{ step: number }> = ({ step }) => {
  if (step === 3) {
    return (
      <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="櫻桃退位減法圖解">
        <text x="48" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">13</text>
        <text x="82" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">−</text>
        <text x="112" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">7</text>
        <text x="142" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">=</text>
        <text x="172" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#e11d48">6</text>
        <line x1="44" y1="32" x2="26" y2="56" stroke="#0f766e" strokeWidth="2" />
        <line x1="52" y1="32" x2="70" y2="56" stroke="#0f766e" strokeWidth="2" />
        <circle cx="26" cy="68" r="14" fill="#fde68a" stroke="#0f766e" strokeWidth="2" />
        <circle cx="70" cy="68" r="14" fill="#ccfbf1" stroke="#0f766e" strokeWidth="2" />
        <text x="26" y="73" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">10</text>
        <text x="70" y="73" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">3</text>
        <text x="108" y="103" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
          10 − 7 = 3，再算 3 + 3 = 6
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="櫻桃進位加法圖解">
      <text x="48" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">8</text>
      <text x="80" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">+</text>
      <text x="112" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">5</text>
      <text x="142" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">=</text>
      <text x="172" y="26" textAnchor="middle" fontSize="18" fontWeight="800" fill="#e11d48">
        {step >= 2 ? '13' : '?'}
      </text>
      <line x1="108" y1="32" x2="90" y2="56" stroke="#0f766e" strokeWidth="2" />
      <line x1="116" y1="32" x2="134" y2="56" stroke="#0f766e" strokeWidth="2" />
      <circle cx="90" cy="68" r="14" fill={step === 0 ? '#fde68a' : '#ccfbf1'} stroke="#0f766e" strokeWidth="2" />
      <circle cx="134" cy="68" r="14" fill={step === 1 ? '#fde68a' : '#ffffff'} stroke="#0f766e" strokeWidth="2" />
      <text x="90" y="73" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">2</text>
      {step >= 1 && (
        <text x="134" y="73" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">3</text>
      )}
      {step === 2 && (
        <path d="M 48 34 Q 68 58 76 68" fill="none" stroke="#e11d48" strokeWidth="2" strokeDasharray="3 2" />
      )}
      <text x="105" y="103" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
        {step === 0 ? '8 差 2 湊成 10' : step === 1 ? '5 拆成 2 和 3' : '8+2=10，10+3=13'}
      </text>
    </svg>
  );
};

const NumberBondsStepSvg: React.FC<{ step: number }> = ({ step }) => (
  <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="數字鍵結步驟圖解">
    <line x1="105" y1="28" x2="62" y2="74" stroke="#334155" strokeWidth="2" />
    <line x1="105" y1="28" x2="148" y2="74" stroke="#334155" strokeWidth="2" />
    <circle cx="105" cy="28" r="19" fill={step === 1 ? '#ffe4e6' : '#ccfbf1'} stroke="#0f766e" strokeWidth="2.2" />
    <circle cx="62" cy="74" r="17" fill="#ffffff" stroke="#334155" strokeWidth="2" />
    <circle cx="148" cy="74" r="17" fill={step === 2 ? '#ffe4e6' : '#ffffff'} stroke="#334155" strokeWidth="2" />
    <text x="105" y="33" textAnchor="middle" fontSize="14" fontWeight="800" fill={step === 1 ? '#e11d48' : '#0f172a'}>
      {step === 0 ? '整體' : '15'}
    </text>
    <text x="62" y="79" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
      {step === 0 ? '部分' : '7'}
    </text>
    <text x="148" y="79" textAnchor="middle" fontSize="13" fontWeight="800" fill={step === 2 ? '#e11d48' : '#0f172a'}>
      {step === 0 ? '部分' : '8'}
    </text>
    <text x="105" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
      {step === 0 ? '下方兩部分相加 = 上方整體' : step === 1 ? '求上方：7 + 8 = 15' : '求下方：15 − 7 = 8'}
    </text>
  </svg>
);

const BarModelStepSvg: React.FC<{ step: number }> = ({ step }) => {
  if (step === 2) {
    return (
      <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="條狀圖相差比較圖解">
        <rect x="16" y="18" width="160" height="24" fill="#ccfbf1" stroke="#0f172a" strokeWidth="1.6" />
        <text x="96" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">長條 30</text>
        <rect x="16" y="50" width="76" height="24" fill="#fef3c7" stroke="#0f172a" strokeWidth="1.6" />
        <text x="54" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">短條 12</text>
        <line x1="92" y1="62" x2="176" y2="62" stroke="#e11d48" strokeWidth="2" strokeDasharray="4 2" />
        <text x="134" y="57" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e11d48">相差 18</text>
        <text x="105" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
          長 − 短：30 − 12 = 18
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="條狀圖部分整體圖解">
      <text x="105" y="20" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">總數：45</text>
      <path d="M16 30 L16 24 L194 24 L194 30" fill="none" stroke="#475569" strokeWidth="1.5" />
      <rect x="16" y="35" width="76" height="32" fill="#ccfbf1" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="92" y="35" width="102" height="32" fill={step === 1 ? '#ffe4e6' : '#fef3c7'} stroke="#0f172a" strokeWidth="1.6" />
      <text x="54" y="55" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">蘋果 18</text>
      <text x="143" y="55" textAnchor="middle" fontSize="11" fontWeight="800" fill={step === 1 ? '#e11d48' : '#0f172a'}>
        {step === 0 ? '橘子 ?' : '橘子 27'}
      </text>
      <text x="105" y="98" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
        {step === 0 ? '先確認總數 45 與已知段 18' : '45 − 18 = 27'}
      </text>
    </svg>
  );
};

const AreaModelStepSvg: React.FC<{ step: number }> = ({ step }) => (
  <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="面積模型步驟圖解">
    <text x="80" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">20</text>
    <text x="144" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">4</text>
    <text x="34" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">30</text>
    <text x="34" y="75" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f766e">6</text>
    <rect x="48" y="24" width="64" height="30" fill={step === 1 ? '#ffe4e6' : '#ffffff'} stroke="#0f172a" strokeWidth="1.8" />
    <rect x="112" y="24" width="64" height="30" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    <rect x="48" y="54" width="64" height="30" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    <rect x="112" y="54" width="64" height="30" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
    {step >= 1 && (
      <>
        <text x="80" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">600</text>
        <text x="144" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">120</text>
        <text x="80" y="74" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">120</text>
        <text x="144" y="74" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">24</text>
      </>
    )}
    <text x="108" y="105" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
      {step === 0
        ? '24 拆 20+4；36 拆 30+6'
        : step === 1
          ? '逐格相乘：30×20=600…'
          : '全部相加 = 864'}
    </text>
  </svg>
);

const NumberLineStepSvg: React.FC<{ step: number }> = ({ step }) => (
  <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="開放數線步驟圖解">
    <line x1="14" y1="68" x2="196" y2="68" stroke="#0f172a" strokeWidth="2" />
    <circle cx="24" cy="68" r="3.5" fill="#0f172a" />
    <text x="24" y="86" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">34</text>
    {step >= 1 && (
      <>
        <path d="M 24 68 Q 52 24 80 68" fill="none" stroke="#0f766e" strokeWidth="2" />
        <text x="52" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">+10</text>
        <circle cx="80" cy="68" r="3.5" fill="#0f766e" />
        <text x="80" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f766e">44</text>

        <path d="M 80 68 Q 108 24 136 68" fill="none" stroke="#0f766e" strokeWidth="2" />
        <text x="108" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">+10</text>
        <circle cx="136" cy="68" r="3.5" fill="#0f766e" />
        <text x="136" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f766e">54</text>
      </>
    )}
    {step >= 2 && (
      <>
        <path d="M 136 68 Q 160 32 184 68" fill="none" stroke="#e11d48" strokeWidth="2.2" />
        <text x="160" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e11d48">+5</text>
        <circle cx="184" cy="68" r="4" fill="#e11d48" />
        <text x="184" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">59</text>
      </>
    )}
    <text x="105" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
      {step === 0 ? '加法從 34 往右跳' : step === 1 ? '先跳兩個 +10 到 54' : '再跳 +5 到終點 59'}
    </text>
  </svg>
);

const KenKenStepSvg: React.FC<{ step: number }> = ({ step }) => {
  const vals = [
    ['3', step >= 1 ? '2' : '', step >= 2 ? '1' : ''],
    [step >= 2 ? '1' : '', step >= 1 ? '3' : '', step >= 2 ? '2' : ''],
    [step >= 2 ? '2' : '', step >= 2 ? '1' : '', step >= 2 ? '3' : ''],
  ];
  return (
    <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="KenKen 步驟圖解">
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => {
          const x = 55 + c * 32;
          const y = 8 + r * 30;
          const highlight =
            (step === 0 && r === 0 && c === 0) ||
            (step === 1 && c === 1 && (r === 0 || r === 1));
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width="32"
                height="30"
                fill={highlight ? '#fde68a' : '#ffffff'}
                stroke="#0f172a"
                strokeWidth="1.8"
              />
              {r === 0 && c === 0 && (
                <text x={x + 3} y={y + 9} fontSize="8" fontWeight="700" fill="#0f766e">3</text>
              )}
              {r === 0 && c === 1 && (
                <text x={x + 3} y={y + 9} fontSize="8" fontWeight="700" fill="#0f766e">5+</text>
              )}
              <text x={x + 16} y={y + 22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#e11d48">
                {vals[r][c]}
              </text>
            </g>
          );
        }),
      )}
      <text x="105" y="110" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
        {step === 0 ? '① 單格「3」直接填 3' : step === 1 ? '②「5+」填 2 與 3' : '③ 每行每列 1~3 不重複填滿'}
      </text>
    </svg>
  );
};

const NumberPyramidStepSvg: React.FC<{ step: number }> = ({ step }) => {
  const Brick = ({
    x,
    y,
    val,
    fill,
    textColor = '#0f172a',
  }: {
    x: number;
    y: number;
    val: string;
    fill: string;
    textColor?: string;
  }) => (
    <g>
      <rect x={x} y={y} width="44" height="26" fill={fill} stroke="#0f172a" strokeWidth="1.6" />
      <text x={x + 22} y={y + 18} textAnchor="middle" fontSize="13" fontWeight="800" fill={textColor}>
        {val}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 210 115" className="h-28 w-52 shrink-0" aria-label="算式金字塔步驟圖解">
      <Brick
        x={83}
        y={8}
        val={step === 0 ? '15' : '15'}
        fill={step === 0 ? '#ffe4e6' : step === 1 ? '#f1f5f9' : '#dcfce7'}
        textColor={step === 0 ? '#e11d48' : '#0f172a'}
      />
      <Brick
        x={61}
        y={34}
        val="8"
        fill={step === 0 ? '#fde68a' : step === 1 ? '#f1f5f9' : '#dcfce7'}
        textColor={step === 0 ? '#e11d48' : '#0f172a'}
      />
      <Brick
        x={105}
        y={34}
        val="7"
        fill={step === 1 ? '#ffe4e6' : step === 0 ? '#fde68a' : '#dcfce7'}
        textColor={step <= 1 ? '#e11d48' : '#0f172a'}
      />
      <Brick x={39} y={60} val="3" fill="#f1f5f9" />
      <Brick x={83} y={60} val="5" fill="#f1f5f9" />
      <Brick x={127} y={60} val="2" fill="#f1f5f9" />
      <text x="105" y="104" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
        {step === 0
          ? '由下往上：3+5=8，5+2=7，8+7=15'
          : step === 1
            ? '由上往下逆推：15 − 8 = 7'
            : '驗算：8 + 7 = 15 ✓'}
      </text>
    </svg>
  );
};

export const GuideStepDiagram: React.FC<GuideStepDiagramProps> = ({ toolId, stepIndex }) => {
  if (toolId === 'hundred-grid') return <HundredGridStepSvg step={stepIndex} />;
  if (toolId === 'cherry-decomp') return <CherryStepSvg step={stepIndex} />;
  if (toolId === 'number-bonds') return <NumberBondsStepSvg step={stepIndex} />;
  if (toolId === 'bar-model') return <BarModelStepSvg step={stepIndex} />;
  if (toolId === 'area-model') return <AreaModelStepSvg step={stepIndex} />;
  if (toolId === 'number-line') return <NumberLineStepSvg step={stepIndex} />;
  if (toolId === 'kenken-puzzle') return <KenKenStepSvg step={stepIndex} />;
  if (toolId === 'number-pyramid') return <NumberPyramidStepSvg step={stepIndex} />;
  return null;
};
