import { INTERNATIONAL_TOOL_GUIDES } from './internationalGuides';

export interface TutorialStep {
  heading: string;
  detail: string;
  formula?: string;
}

export interface ToolTutorial {
  toolId: string;
  title: string;
  summary: string;
  exampleLabel: string;
  steps: TutorialStep[];
}

const CORE_TUTORIALS: ToolTutorial[] = [
  {
    toolId: 'vertical-add-sub',
    title: '直式加減練習',
    summary: '相同位值上下對齊，從最右邊的「個位」開始往左逐位計算，注意進位記 1、退位借 10。',
    exampleLabel: '範例：348 + 175 = 523',
    steps: [
      { heading: '個位、十位、百位對齊', detail: '先把 348 與 175 的個位 8 和 5、十位 4 和 7、百位 3 和 1 上下對齊寫好。', formula: '  3 4 8  +  1 7 5' },
      { heading: '先算個位並進位', detail: '個位 8 + 5 = 13，個位寫 3，滿十向十位進 1（在十位上方做小記號 1）。', formula: '8 + 5 = 13 → 寫 3 進 1' },
      { heading: '再算十位（記得加進位）', detail: '十位 4 + 7 + 進位 1 = 12，十位寫 2，滿十再向百位進 1。', formula: '4 + 7 + 1 = 12 → 寫 2 進 1' },
      { heading: '最後算百位完成答案', detail: '百位 3 + 1 + 進位 1 = 5，得到完整答案 523！（減法不夠減時改向高位借 1 當 10）', formula: '3 + 1 + 1 = 5 → 答案 523' },
    ],
  },
  {
    toolId: 'vertical-mul-div',
    title: '直式乘除練習',
    summary: '乘法由個位往左逐位相乘再加進位；除法由最高位往右試商、相乘、相減、再放下一位。',
    exampleLabel: '範例：24 × 3 = 72 ／ 74 ÷ 3 = 24 餘 2',
    steps: [
      { heading: '直式乘法：先乘個位', detail: '計算 24 × 3，先用 3 乘個位 4：3 × 4 = 12，個位寫 2，向十位進 1。', formula: '3 × 4 = 12 → 寫 2 進 1' },
      { heading: '直式乘法：再乘十位加進位', detail: '再用 3 乘十位 2：3 × 2 = 6，加上進位 1 得 7，答案就是 72。', formula: '3 × 2 + 1 = 7 → 答案 72' },
      { heading: '直式除法：從最高位試商', detail: '計算 74 ÷ 3，先看十位 7：3 × 2 = 6 最接近 7，商的十位寫 2，餘 7 − 6 = 1。', formula: '7 ÷ 3 = 2 餘 1' },
      { heading: '直式除法：放下個位求商與餘數', detail: '把個位 4 放下來變 14，3 × 4 = 12，商的個位寫 4，最後餘 14 − 12 = 2。', formula: '14 ÷ 3 = 4 餘 2 → 24 餘 2' },
    ],
  },
  {
    toolId: 'mental-math',
    title: '口算與九九乘法',
    summary: '善用湊十法、九九乘法口訣與末尾補 0 規則，讓基本算式 2 秒內直接反應。',
    exampleLabel: '範例：8 + 7、7 × 8、300 × 4',
    steps: [
      { heading: '加減口算用「湊十法」', detail: '看到 8 + 7，心裡想 8 差 2 變 10，把 7 拆成 2 和 5，立刻算出 10 + 5 = 15。', formula: '8 + 7 = (8 + 2) + 5 = 15' },
      { heading: '九九乘法熟記口訣', detail: '7 × 8 念「七八五十六」，乘法具交換律，8 × 7 一樣是 56。', formula: '7 × 8 = 56' },
      { heading: '表內除法用乘法反推', detail: '看到 56 ÷ 7，想「7 乘多少等於 56？」，七八五十六，所以商是 8。', formula: '56 ÷ 7 = 8（因 7 × 8 = 56）' },
      { heading: '整十整百先算非零再補 0', detail: '計算 300 × 4，先算 3 × 4 = 12，再把後面兩個 0 補回來得 1200。', formula: '300 × 4 → 3×4=12 → 1200' },
    ],
  },
  {
    toolId: 'abacus-calc',
    title: '珠算練習',
    summary: '算盤上珠 1 顆代表 5、下珠 1 顆代表 1，靠梁記數；遇不夠加或不夠減時，套用直觀加減口訣（如加 4 = 加 5 減 1）。',
    exampleLabel: '範例：3 + 4 − 2 = 5（直式連加減）',
    steps: [
      { heading: '歸零，認識定位點', detail: '先歸零讓所有算珠離梁，找到個位定位點。上珠 1 顆 = 5，下珠 1 顆 = 1。', formula: '上珠 = 5，下珠 = 1' },
      { heading: '撥入第一口數字 3', detail: '右手大拇指把個位 3 顆下珠向上撥靠梁，目前盤面顯示 3。', formula: '盤面：0 + 3 = 3' },
      { heading: '第二口 +4（口訣：加 5 減 1）', detail: '下珠剩 1 顆不夠直接加 4，改用「加 5 減 1」：撥入上珠 5、同時減去 1 顆下珠，盤面變 7。', formula: '3 + 4 → 3 + 5 − 1 = 7' },
      { heading: '第三口 −2 並讀盤寫答案', detail: '直接減去 2 顆下珠，盤面剩上珠 1 顆，讀出答案 5 寫在橫線下方。', formula: '7 − 2 = 5 → 答案 5' },
    ],
  },
  {
    toolId: 'mental-abacus',
    title: '心算練習',
    summary: '在腦海中浮現算盤珠像，依序映入每一口數字並以加減口訣（如加 8 = 減 2 加 10、減 5 = 減 10 加 5）完成計算。',
    exampleLabel: '範例：14 + 8 − 5 = 17（腦中珠像）',
    steps: [
      { heading: '腦中建立十位與個位珠像', detail: '眼睛看第一口 14，在腦海中浮現十位 1 顆下珠、個位 4 顆下珠的畫面。', formula: '珠像：十位 1 ｜ 個位 4' },
      { heading: '映入第二口 +8（口訣：減 2 加 10）', detail: '個位 4 不夠直接加 8，改用「減 2 加 10」：個位減 2 變 2、十位加 1（進 10）變 2，珠像變 22。', formula: '14 + 8 → 14 − 2 + 10 = 22' },
      { heading: '映入第三口 −5（口訣：減 10 加 5）', detail: '個位 2 不夠直接減 5，改用「減 10 加 5」：十位減 1（退 10）變 1、個位加 5 變 7，珠像變 17。', formula: '22 − 5 → 22 − 10 + 5 = 17' },
      { heading: '直接讀出腦中珠像寫答案', detail: '十位 1、個位 7，不需紙筆列式即可寫出答案 17！', formula: '最終珠像 = 17' },
    ],
  },
  {
    toolId: 'four-operations',
    title: '四則混合運算',
    summary: '牢記運算順序三大鐵律：① 有括號先算括號內 ② 先乘除 ③ 後加減，同級由左往右算。',
    exampleLabel: '範例：(12 + 8) × 3 − 15 = 45',
    steps: [
      { heading: '第一步：先看有沒有括號', detail: '題目有 (12 + 8)，括號最優先！先算出 12 + 8 = 20，其餘照抄。', formula: '(12 + 8) × 3 − 15 → 20 × 3 − 15' },
      { heading: '第二步：先算乘法或除法', detail: '剩下 20 × 3 − 15，乘法優先於減法，先算 20 × 3 = 60。', formula: '20 × 3 − 15 → 60 − 15' },
      { heading: '第三步：最後算加法或減法', detail: '只剩減法 60 − 15 = 45，寫出最終答案！', formula: '60 − 15 = 45' },
    ],
  },
  {
    toolId: 'fractions-decimals',
    title: '分數與小數計算',
    summary: '分數加減先確認分母相同（不同要先通分），算完約分至最簡；小數加減務必「小數點對齊」。',
    exampleLabel: '範例：1/4 + 1/2 = 3/4 ／ 1.45 + 0.8 = 2.25',
    steps: [
      { heading: '分數：先看分母是否相同', detail: '1/4 與 1/2 分母不同，不能直接相加，要先找出最小公倍數 4 當公分母。', formula: '1/4 + 1/2（分母 4 與 2 不同）' },
      { heading: '分數：擴分通分讓分母一致', detail: '把 1/2 的分子分母同乘 2 變成 2/4，現在分母都是 4 了！', formula: '1/2 = 2/4 → 1/4 + 2/4' },
      { heading: '分數：分子相加並檢查約分', detail: '分母維持 4，分子 1 + 2 = 3，得 3/4（已是最簡分數）。', formula: '1/4 + 2/4 = 3/4' },
      { heading: '小數：小數點上下對齊再算', detail: '1.45 + 0.8 把小數點對齊，0.8 補成 0.80，從百分位加起得 2.25。', formula: '1.45 + 0.80 = 2.25' },
    ],
  },
  {
    toolId: 'factors-multiples',
    title: '因數與倍數',
    summary: '找因數用「成對相乘」不遺漏；最大公因數與最小公倍數善用「短除法」最快速。',
    exampleLabel: '範例：12 與 18 的因數、最大公因數與最小公倍數',
    steps: [
      { heading: '成對列出全部因數', detail: '12 = 1×12 = 2×6 = 3×4，由小到大排列即得所有因數：1, 2, 3, 4, 6, 12。', formula: '12 的因數：1, 2, 3, 4, 6, 12' },
      { heading: '短除法找出公因數', detail: '把 12 與 18 一起除以質數 2 得 6、9，再同除以 3 得 2、3（已互質停止）。', formula: '12, 18 ÷ 2 → 6, 9 ÷ 3 → 2, 3' },
      { heading: '左側連乘 = 最大公因數', detail: '把短除法左側的除數全部相乘：2 × 3 = 6，即最大公因數為 6。', formula: '最大公因數 = 2 × 3 = 6' },
      { heading: 'L 形全乘 = 最小公倍數', detail: '左側除數與最底商全部相乘：2 × 3 × 2 × 3 = 36，即最小公倍數為 36。', formula: '最小公倍數 = 2×3×2×3 = 36' },
    ],
  },
  {
    toolId: 'clock-time',
    title: '時鐘與時間計算',
    summary: '短針（時針）看「幾時」、長針（分針）每走 1 大格是 5 分鐘；經過時間滿 60 分進位 1 小時。',
    exampleLabel: '範例：鐘面 3:20，經過 50 分鐘後是幾點幾分？',
    steps: [
      { heading: '先看短針（時針）定「時」', detail: '短針過了 3 還沒到 4，所以現在是「3 時」。', formula: '時針指在 3 與 4 之間 → 3 時' },
      { heading: '再看長針（分針）定「分」', detail: '長針指向 4，每大格 5 分鐘：4 × 5 = 20，所以鐘面是 3:20。', formula: '4 × 5 = 20 → 3 時 20 分' },
      { heading: '加上經過的分鐘數', detail: '從 3:20 經過 50 分鐘，先將分鐘相加：20 + 50 = 70 分鐘。', formula: '20 分 + 50 分 = 70 分' },
      { heading: '滿 60 分進位 1 小時', detail: '70 分 = 1 小時 10 分，原本 3 時 + 1 時 = 4 時，答案是 4:10。', formula: '3 時 70 分 → 4 時 10 分 (4:10)' },
    ],
  },
  {
    toolId: 'units-coins',
    title: '單位與錢幣換算',
    summary: '記住單位進率（1m=100cm、1km=1000m、1kg=1000g），大換小乘進率；算錢幣由大面額加到小面額。',
    exampleLabel: '範例：3 公尺 25 公分 = 325 公分',
    steps: [
      { heading: '先確認兩個單位的進率', detail: '1 公尺 = 100 公分（1 公分 = 10 毫米，1 公里 = 1000 公尺，1 公斤 = 1000 公克）。', formula: '1 公尺 = 100 公分' },
      { heading: '把大單位換成小單位', detail: '3 公尺就是 3 個 100 公分：3 × 100 = 300 公分。', formula: '3 公尺 = 300 公分' },
      { heading: '再加上原本的零頭數字', detail: '把 300 公分加上題目剩下的 25 公分，得 325 公分。', formula: '300 + 25 = 325 公分' },
      { heading: '錢幣題：從最大面額累加', detail: '先算百元鈔，再加 50 元、10 元、5 元、1 元硬幣，邊算邊加最不容易漏算。', formula: '200 + 50 + 30 + 4 = 284 元' },
    ],
  },
  {
    toolId: 'geometry-charts',
    title: '幾何圖形與統計表',
    summary: '先辨認圖形與「底、高」標示，套用正確周長或面積公式；統計圖先讀出每根長條數值再運算。',
    exampleLabel: '範例：三角形底 10 cm、高 6 cm 求面積',
    steps: [
      { heading: '辨認圖形與已知邊長', detail: '確認是長方形、正方形、三角形或平行四邊形，找出底 = 10、高 = 6。', formula: '底 = 10 cm，高 = 6 cm' },
      { heading: '選對周長或面積公式', detail: '長方形面積 = 長×寬；平行四邊形 = 底×高；三角形面積記得要「÷ 2」！', formula: '三角形面積 = 底 × 高 ÷ 2' },
      { heading: '代入數字算出答案與單位', detail: '10 × 6 ÷ 2 = 30，面積單位寫 cm²，周長單位寫 cm。', formula: '10 × 6 ÷ 2 = 30 cm²' },
      { heading: '長條圖：先讀數值再比較', detail: '先看每根柱子頂端數字，問「共有」用加法，問「相差」用最大值減最小值。', formula: '總和 = 各柱相加；相差 = 大 − 小' },
    ],
  },
];

const INTERNATIONAL_TUTORIALS: ToolTutorial[] = INTERNATIONAL_TOOL_GUIDES.map((guide) => ({
  toolId: guide.toolId,
  title: guide.title,
  summary: guide.shortRule,
  exampleLabel: guide.exampleTitle,
  steps: guide.steps.map((step, idx) => ({
    heading: step.heading,
    detail: step.detail,
    formula: guide.exampleLines[idx] ?? guide.exampleLines[guide.exampleLines.length - 1],
  })),
}));

const ALL_TUTORIALS: ToolTutorial[] = [...CORE_TUTORIALS, ...INTERNATIONAL_TUTORIALS];

const TUTORIAL_BY_ID: Record<string, ToolTutorial> = Object.fromEntries(
  ALL_TUTORIALS.map((item) => [item.toolId, item]),
);

export const ALL_TOOL_TUTORIAL_IDS: string[] = ALL_TUTORIALS.map((item) => item.toolId);

export function getToolTutorialById(toolId: string): ToolTutorial | null {
  return TUTORIAL_BY_ID[toolId] ?? null;
}
