import React from 'react';
import { GuideStepDiagram } from './GuideStepDiagrams';

interface ToolTutorialDiagramProps {
  toolId: string;
  stepIndex: number;
}

const VerticalAddSubStepSvg: React.FC<{ step: number }> = ({ step }) => (
  <svg viewBox="0 0 210 118" className="h-28 w-52 shrink-0" aria-label="直式加減步驟圖解">
    {step >= 1 && (
      <text x="104" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">1</text>
    )}
    {step >= 2 && (
      <text x="78" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">1</text>
    )}
    {step === 1 && <rect x="118" y="24" width="24" height="68" rx="4" fill="#fef3c7" />}
    {step === 2 && <rect x="92" y="24" width="24" height="68" rx="4" fill="#fef3c7" />}
    {step === 3 && <rect x="66" y="24" width="24" height="68" rx="4" fill="#dcfce7" />}
    <text x="78" y="42" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">3</text>
    <text x="104" y="42" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">4</text>
    <text x="130" y="42" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">8</text>
    <text x="52" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">+</text>
    <text x="78" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">1</text>
    <text x="104" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">7</text>
    <text x="130" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">5</text>
    <line x1="44" y1="70" x2="144" y2="70" stroke="#0f172a" strokeWidth="2.2" />
    {step >= 3 && <text x="78" y="88" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e11d48">5</text>}
    {step >= 2 && <text x="104" y="88" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e11d48">2</text>}
    {step >= 1 && <text x="130" y="88" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e11d48">3</text>}
    <text x="105" y="110" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
      {step === 0 ? '① 百、十、個位上下對齊' : step === 1 ? '② 個位 8+5=13 寫3進1' : step === 2 ? '③ 十位 4+7+1=12 寫2進1' : '④ 百位 3+1+1=5 → 523'}
    </text>
  </svg>
);

const VerticalMulDivStepSvg: React.FC<{ step: number }> = ({ step }) => {
  if (step >= 2) {
    return (
      <svg viewBox="0 0 210 118" className="h-28 w-52 shrink-0" aria-label="直式除法步驟圖解">
        <text x="108" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#e11d48">2</text>
        {step >= 3 && <text x="128" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#e11d48">4</text>}
        <text x="80" y="48" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">3</text>
        <path d="M 94 52 L 94 30 L 146 30" fill="none" stroke="#0f172a" strokeWidth="2" />
        <text x="118" y="48" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">7 4</text>
        <text x="108" y="66" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f766e">6</text>
        <line x1="96" y1="70" x2="144" y2="70" stroke="#0f172a" strokeWidth="1.5" />
        <text x="118" y="86" textAnchor="middle" fontSize="14" fontWeight="800" fill={step === 3 ? '#e11d48' : '#0f172a'}>
          {step === 2 ? '1' : '1 4 → 餘 2'}
        </text>
        <text x="105" y="109" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
          {step === 2 ? '③ 7÷3 商 2 餘 1' : '④ 放下 4 得 14÷3 = 4 餘 2'}
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 210 118" className="h-28 w-52 shrink-0" aria-label="直式乘法步驟圖解">
      <text x="95" y="22" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">進 1</text>
      <text x="95" y="42" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">2</text>
      <text x="120" y="42" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">4</text>
      <text x="72" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">×</text>
      <text x="120" y="64" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">3</text>
      <line x1="64" y1="70" x2="136" y2="70" stroke="#0f172a" strokeWidth="2.2" />
      {step >= 1 && <text x="95" y="90" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e11d48">7</text>}
      <text x="120" y="90" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e11d48">2</text>
      <text x="105" y="110" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
        {step === 0 ? '① 3×4=12，個位寫 2 進 1' : '② 3×2+1=7 → 答案 72'}
      </text>
    </svg>
  );
};

const AbacusStepSvg: React.FC<{ step: number; isMental: boolean }> = ({ step, isMental }) => {
  const activeUpper = isMental ? step >= 2 : step >= 2;
  const activeLower = isMental ? (step === 0 ? 4 : step === 1 ? 2 : 2) : step === 0 ? 0 : step === 1 ? 3 : step === 2 ? 2 : 0;
  return (
    <svg viewBox="0 0 210 118" className="h-28 w-52 shrink-0" aria-label="珠心算算盤步驟圖解">
      <rect x="28" y="10" width="154" height="82" rx="6" fill={isMental ? '#f0fdfa' : '#ffffff'} stroke="#0f172a" strokeWidth="2.2" />
      <line x1="28" y1="36" x2="182" y2="36" stroke="#0f172a" strokeWidth="3" />
      <line x1="105" y1="10" x2="105" y2="92" stroke="#64748b" strokeWidth="2" />
      <ellipse cx="105" cy={activeUpper ? 28 : 19} rx="14" ry="6" fill={activeUpper ? '#f59e0b' : '#cbd5e1'} stroke="#0f172a" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => {
        const up = i < activeLower;
        const cy = up ? 44 + i * 11 : 54 + i * 11;
        return (
          <ellipse
            key={i}
            cx="105"
            cy={Math.min(85, cy)}
            rx="14"
            ry="5"
            fill={up ? '#0f766e' : '#e2e8f0'}
            stroke="#0f172a"
            strokeWidth="1.3"
          />
        );
      })}
      <text x="105" y="110" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f766e">
        {isMental
          ? step === 0
            ? '① 腦中映出 14 珠像'
            : step === 1
              ? '② +8：減 2 加 10 → 22'
              : step === 2
                ? '③ −5：減 10 加 5 → 17'
                : '④ 讀出腦中珠像：17'
          : step === 0
            ? '① 上珠=5、下珠=1，先歸零'
            : step === 1
              ? '② 加 3 顆下珠 → 3'
              : step === 2
                ? '③ +4：加 5 減 1 → 7'
                : '④ −2：減 2 顆下珠 → 5'}
      </text>
    </svg>
  );
};

function computeFormulaFontSize(line: string, maxWidthPx: number): number {
  let units = 0;
  for (const ch of line) {
    units += ch.charCodeAt(0) > 255 ? 1 : 0.58;
  }
  const fitted = maxWidthPx / Math.max(1, units);
  return Math.max(8.5, Math.min(11.5, Number(fitted.toFixed(1))));
}

const FormulaHighlightSvg: React.FC<{
  lines: [string, string, string];
  highlightIdx: number;
  caption: string;
}> = ({ lines, highlightIdx, caption }) => (
  <svg viewBox="0 0 260 124" className="h-28 w-64 shrink-0" aria-label="計算步驟圖解">
    {lines.map((line, idx) => {
      const active = idx === highlightIdx;
      const fontSize = computeFormulaFontSize(line, 234);
      return (
        <g key={line}>
          <rect
            x="6"
            y={8 + idx * 30}
            width="248"
            height="25"
            rx="6"
            fill={active ? '#fef3c7' : '#f8fafc'}
            stroke={active ? '#d97706' : '#cbd5e1'}
            strokeWidth={active ? '1.8' : '1'}
          />
          <text
            x="130"
            y={24.5 + idx * 30}
            textAnchor="middle"
            fontSize={fontSize}
            fontWeight={active ? '800' : '600'}
            fill={active ? '#9a3412' : '#334155'}
          >
            {line}
          </text>
        </g>
      );
    })}
    <text x="130" y="115" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
      {caption}
    </text>
  </svg>
);

const CoreTutorialDiagram: React.FC<ToolTutorialDiagramProps> = ({ toolId, stepIndex }) => {
  if (toolId === 'vertical-add-sub') return <VerticalAddSubStepSvg step={stepIndex} />;
  if (toolId === 'vertical-mul-div') return <VerticalMulDivStepSvg step={stepIndex} />;
  if (toolId === 'abacus-calc') return <AbacusStepSvg step={stepIndex} isMental={false} />;
  if (toolId === 'mental-abacus') return <AbacusStepSvg step={stepIndex} isMental />;

  if (toolId === 'mental-math') {
    return (
      <FormulaHighlightSvg
        lines={['8 + 7 = (8+2) + 5 = 15', '7 × 8 = 56  ↔  56 ÷ 7 = 8', '300 × 4 → 3×4=12 → 1200']}
        highlightIdx={Math.min(2, stepIndex === 0 ? 0 : stepIndex <= 2 ? 1 : 2)}
        caption={stepIndex === 0 ? '① 湊十法心算' : stepIndex === 1 ? '② 九九乘法口訣' : stepIndex === 2 ? '③ 乘除互逆' : '④ 先算非零再補 0'}
      />
    );
  }
  if (toolId === 'four-operations') {
    return (
      <FormulaHighlightSvg
        lines={['(12 + 8) × 3 − 15', '= 20 × 3 − 15', '= 60 − 15 = 45']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 先算括號內 12+8=20' : stepIndex === 1 ? '② 先乘除 20×3=60' : '③ 後加減 60−15=45'}
      />
    );
  }
  if (toolId === 'fractions-decimals') {
    return (
      <FormulaHighlightSvg
        lines={['1/4 + 1/2 → 分母先通分', '= 1/4 + 2/4 = 3/4', '1.45 + 0.80 = 2.25']}
        highlightIdx={stepIndex === 0 ? 0 : stepIndex <= 2 ? 1 : 2}
        caption={stepIndex === 0 ? '① 檢查分母' : stepIndex === 1 ? '② 擴分通分' : stepIndex === 2 ? '③ 分子相加約分' : '④ 小數點對齊'}
      />
    );
  }
  if (toolId === 'factors-multiples') {
    return (
      <FormulaHighlightSvg
        lines={['12 = 1×12 = 2×6 = 3×4', '短除：12,18 ÷2→6,9 ÷3→2,3', '最大公因 6｜最小公倍 36']}
        highlightIdx={stepIndex === 0 ? 0 : stepIndex === 1 ? 1 : 2}
        caption={stepIndex === 0 ? '① 成對找因數' : stepIndex === 1 ? '② 短除法同除質數' : stepIndex === 2 ? '③ 左側乘積=最大公因數' : '④ L形全乘=最小公倍數'}
      />
    );
  }
  if (toolId === 'clock-time') {
    return (
      <FormulaHighlightSvg
        lines={['時針 3~4 間・分針指 4 → 3:20', '3:20 + 50 分 = 3 時 70 分', '滿 60 分進 1 時 → 4:10']}
        highlightIdx={stepIndex <= 1 ? 0 : stepIndex === 2 ? 1 : 2}
        caption={stepIndex === 0 ? '① 短針看「時」' : stepIndex === 1 ? '② 長針每大格 5 分' : stepIndex === 2 ? '③ 分鐘相加' : '④ 滿 60 分進位'}
      />
    );
  }
  if (toolId === 'units-coins') {
    return (
      <FormulaHighlightSvg
        lines={['1 公尺 = 100 公分', '3 公尺 = 300 公分', '300 + 25 = 325 公分']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 確認進率' : stepIndex === 1 ? '② 大單位換小單位' : stepIndex === 2 ? '③ 加上零頭' : '④ 錢幣由大面額累加'}
      />
    );
  }
  if (toolId === 'geometry-charts') {
    return (
      <FormulaHighlightSvg
        lines={['三角形：底 10 cm、高 6 cm', '面積 = 底 × 高 ÷ 2', '10 × 6 ÷ 2 = 30 cm²']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 找出底與高' : stepIndex === 1 ? '② 套用正確公式' : stepIndex === 2 ? '③ 算出數值與單位' : '④ 統計圖先讀高度再加減'}
      />
    );
  }
  if (toolId === 'ten-frames') {
    return (
      <FormulaHighlightSvg
        lines={['第一框 8 顆黑點（上排5 + 下排3）', '補進 2 顆空心點 → 滿 10', '第二框剩 3 顆 → 10 + 3 = 13']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 一眼辨識 8 顆' : stepIndex === 1 ? '② 先補滿 10' : '③ 10 + 3 = 13'}
      />
    );
  }
  if (toolId === 'rechendreieck') {
    return (
      <FormulaHighlightSvg
        lines={['內區 (3, 5, 4) → 相鄰兩區相加', '左 3+5=8｜右 3+4=7｜底 5+4=9', '反推：(8+7+9)÷2=12 → 12−9=3']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 相鄰內區相加得外邊' : stepIndex === 1 ? '② 已知邊減內區推空格' : '③ 三邊和÷2 反推內區'}
      />
    );
  }
  if (toolId === 'lattice-mul') {
    return (
      <FormulaHighlightSvg
        lines={['24 × 36 → 逐格寫十位/個位', '0/6、1/2、1/2、2/4', '由右下沿斜線相加 → 864']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 逐格填單一位乘積' : stepIndex === 1 ? '② 沿斜線相加' : '③ 滿十向左進位得 864'}
      />
    );
  }
  if (toolId === 'balance-scale') {
    return (
      <FormulaHighlightSvg
        lines={['左盤：□ + □ + 3  ＝  右盤：15', '兩邊同時拿掉 3 → □ + □ = 12', '平均分給 2 個 □ → □ = 6']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 左右兩盤重量相等' : stepIndex === 1 ? '② 兩邊同減 3' : '③ 12 ÷ 2 = 6'}
      />
    );
  }
  if (toolId === 'fraction-wall') {
    return (
      <FormulaHighlightSvg
        lines={['整條 = 1，切 2 格為 1/2', '往下對齊切 6 格的長條 → 佔 3 格', '1/2 = 3/6（等值分數）']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 觀察切分等份' : stepIndex === 1 ? '② 垂直對齊切線' : '③ 讀出等值或比大小'}
      />
    );
  }
  if (toolId === 'magic-square') {
    return (
      <FormulaHighlightSvg
        lines={['目標幻和 = 15（行/列/斜線皆同）', '先找只缺 1 格的線：15−(8+1)=6', '正中央 = 15 ÷ 3 = 5，全部驗算']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 鎖定只缺 1 格的線' : stepIndex === 1 ? '② 逐步解鎖相鄰線' : '③ 3橫3直2斜全部驗算'}
      />
    );
  }
  if (toolId === 'base10-blocks') {
    return (
      <FormulaHighlightSvg
        lines={['百格板=100｜十條柱=10｜小塊=1', '2 百板 + 3 十條 + 4 小塊 = 234', '滿 10 進 1 條；劃掉即減去']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 數百格板與十條柱' : stepIndex === 1 ? '② 數個位小方塊' : '③ 依題意加減計算'}
      />
    );
  }
  if (toolId === 'vedic-math') {
    return (
      <FormulaHighlightSvg
        lines={['同頭尾合十：34×36 → 3×4=12 | 4×6=24', '近百數：97×96 → 97−4=93 | 3×4=12', '乘 11：35×11 → 3 (3+5) 5 = 385']}
        highlightIdx={Math.min(2, stepIndex)}
        caption={stepIndex === 0 ? '① 同頭尾合十速算' : stepIndex === 1 ? '② 近百數補數相乘' : '③ 乘 11 首尾拉開相加'}
      />
    );
  }
  return null;
};

export const ToolTutorialDiagram: React.FC<ToolTutorialDiagramProps> = ({ toolId, stepIndex }) => {
  const international = <GuideStepDiagram toolId={toolId} stepIndex={stepIndex} />;
  const core = <CoreTutorialDiagram toolId={toolId} stepIndex={stepIndex} />;
  return (
    <>
      {international}
      {core}
    </>
  );
};
