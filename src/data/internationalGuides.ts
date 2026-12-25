export interface InternationalToolGuide {
  toolId: string;
  title: string;
  country: string;
  shortRule: string;
  goal: string;
  steps: { heading: string; detail: string }[];
  exampleTitle: string;
  exampleLines: string[];
  parentTip: string;
}

export const INTERNATIONAL_TOOL_GUIDES: InternationalToolGuide[] = [
  {
    toolId: 'hundred-grid',
    title: '百格計算（百ます計算）',
    country: '日本',
    shortRule: '將左欄與頂列對應的兩個數字，依左上角符號（＋、－、×）算出結果填入交叉格。',
    goal: '透過每天 2 分鐘短時集中練習，建立四則心算反射與專注力（日本陰山英男教育法核心）。',
    steps: [
      { heading: '看左上角運算符號', detail: '先確認表格左上角是「＋」、「－」還是「×」。' },
      { heading: '從第一列由左向右填', detail: '用左欄第一個數字，依序與頂列第 1～10 個數字運算並填入格子。' },
      { heading: '記錄完成時間', detail: '寫完後把耗時寫在計時欄，每天觀察自己進步了幾秒，不與別人比較。' },
    ],
    exampleTitle: '範例：加法百格（左上角為 ＋）',
    exampleLines: [
      '若左欄第 1 列是 7，頂列第 1 欄是 5 → 交叉格填 7 + 5 = 12。',
      '減法模式皆以「左欄數 − 頂列數」，系統已確保不出現負數。',
    ],
    parentTip: '剛開始可先選「5×5 入門（25格）」，等孩子能在 1 分鐘內輕鬆寫完再升到 10×10。',
  },
  {
    toolId: 'cherry-decomp',
    title: '櫻桃分解法（さくらんぼ計算）',
    country: '日本',
    shortRule: '把數字拆進下方兩顆「櫻桃圓圈」湊成整十，讓進位加與退位減變成輕鬆心算。',
    goal: '幫助低年級建立「湊十」與「破十」的十進位數感，擺脫掰手指數數。',
    steps: [
      { heading: '加法：先看前數缺多少湊十', detail: '例如 8 + 5，8 還差 2 就滿 10，所以左邊櫻桃圈填 2。' },
      { heading: '把剩下的數放進右邊櫻桃圈', detail: '5 拆成 2 和 3，右邊櫻桃圈填 3。' },
      { heading: '先湊十再加剩下的數', detail: '8 + 2 = 10，再算 10 + 3 = 13，填入等號右邊。' },
      { heading: '減法：把被減數拆成整十與個位', detail: '例如 13 - 7，將 13 拆成 10 和 3；先算 10 - 7 = 3，再把 3 + 3 = 6。' },
    ],
    exampleTitle: '範例：8 + 5 與 13 - 7',
    exampleLines: [
      '進位加：8 + 5 → 把 5 拆成 (2, 3) → (8 + 2) + 3 = 10 + 3 = 13。',
      '退位減：13 - 7 → 把 13 拆成 (10, 3) → (10 - 7) + 3 = 3 + 3 = 6。',
    ],
    parentTip: '請孩子邊填櫻桃圓圈邊念出來：「8 需要 2 變 10，5 分成 2 和 3」，口語化能大幅加速內化。',
  },
  {
    toolId: 'number-bonds',
    title: '數字鍵結（Number Bonds）',
    country: '新加坡',
    shortRule: '上方大圓是「整體」，下方兩圓是「部分」，下方兩數相加必等於上方大圓。',
    goal: '新加坡數學核心啟蒙工具，讓孩子同時理解加法（部分合起來）與減法（整體減掉一部分）。',
    steps: [
      { heading: '辨認空格在哪一顆圓', detail: '觀察空格在最上方（整體）還是下方其中一顆（部分）。' },
      { heading: '上方是空的 → 用加法', detail: '把下方兩顆圓的數字加起來，填入上方整體圓。' },
      { heading: '下方有空的 → 用減法', detail: '用上方整體減掉已知的另一顆部分圓，填入空白圓。' },
    ],
    exampleTitle: '範例：整體 15，左圓 7，右圓空白',
    exampleLines: [
      '因為 7 + ? = 15，用減法算 15 - 7 = 8。',
      '將 8 填入右下角空白圓，完成鍵結！',
    ],
    parentTip: '鼓勵孩子用同一張圖說出 4 個算式（7+8=15、8+7=15、15-7=8、15-8=7），建立加減互逆觀念。',
  },
  {
    toolId: 'bar-model',
    title: '條狀圖解應用題（Bar Model）',
    country: '新加坡',
    shortRule: '把文字應用題畫成長度方條：看懂總長、各段長度與問號位置，就能一眼列出算式。',
    goal: '訓練孩子讀懂應用題的「部分－整體」與「相差比較」結構，不再只靠關鍵字猜加減。',
    steps: [
      { heading: '先看圖上標示的已知數', detail: '確認兩段方條各自代表什麼物品、數值是多少，以及上方大括號的總數。' },
      { heading: '找到「？」問號位置', detail: '問號在上方總數 → 兩段相加；問號在其中一段 → 總數減已知段。' },
      { heading: '比較相差時找長短差', detail: '若題目問「相差幾個」，用較長的那段減去較短的那段。' },
    ],
    exampleTitle: '範例：蘋果與橘子共 45 個，蘋果 18 個，橘子幾個？',
    exampleLines: [
      '上方總數標示 45，左段蘋果 18，右段橘子標示 ？。',
      '算式：45 - 18 = 27（個）。',
    ],
    parentTip: '請孩子先用手指出「哪一段比較長、哪裡是全部」，再動筆列算式，能大幅降低看錯題意。',
  },
  {
    toolId: 'area-model',
    title: '面積模型乘法（Area Model）',
    country: '美國',
    shortRule: '先算出矩形每一格的「十位／個位乘積」，最後把所有格子的乘積加起來得到總答案。',
    goal: '讓孩子真正理解多位數乘法背後的「位值概念」與「分配律」，而不只是死背直式進位口訣。',
    steps: [
      { heading: '觀察上方與左側拆解好的位值', detail: '例如 24 × 36 已幫你拆成上方的 20、4 與左側的 30、6。' },
      { heading: '逐格算出每塊小矩形面積', detail: '左欄數字 × 頂列數字，把乘積填入對應格子（如 30×20=600、30×4=120）。' },
      { heading: '把所有格子加起來', detail: '將 4 格（或 6 格）的數字全部相加，寫入最下方的「總和」欄。' },
    ],
    exampleTitle: '範例：24 × 36',
    exampleLines: [
      '四格分別為：20×30=600、4×30=120、20×6=120、4×6=24。',
      '總和：600 + 120 + 120 + 24 = 864。',
    ],
    parentTip: '學完面積模型後再對照直式乘法，孩子會恍然大悟直式的每一行其實就是面積盒裡的一整列！',
  },
  {
    toolId: 'number-line',
    title: '開放數線跳躍（Open Number Line）',
    country: '荷蘭 / 美國',
    shortRule: '從起點出發，順著上方弧線標示的「+10、+1」向右跳（或「-10、-1」向左跳）到達終點。',
    goal: '培養「拆十計算」的心算策略與數字大小距離感，減少進退位粗心。',
    steps: [
      { heading: '找到起點數字與方向', detail: '加法從最左端起點「往右」跳；減法從最右端起點「往左」跳。' },
      { heading: '一跳一跳心算累積', detail: '每跳過一個 +10 弧線就把十位加 1（或減 1），最後再跳個位數的弧線。' },
      { heading: '把抵達終點的數字寫出來', detail: '算出最後停下的位置，填入「？」或答案格。' },
    ],
    exampleTitle: '範例：34 + 25',
    exampleLines: [
      '從 34 出發，跳 +10 到 44，再跳 +10 到 54，最後跳 +5 到 59。',
      '答案就是 59！',
    ],
    parentTip: '建議讓孩子用紙筆在每個落點（黑點下方）標出中間數字（如 44、54），不容易算錯。',
  },
  {
    toolId: 'kenken-puzzle',
    title: '算術方陣謎題（KenKen）',
    country: '日本',
    shortRule: '每行每列填入 1～N 不重複，且每個粗框（籠子）內的數字經由左上角符號運算後必等於目標數。',
    goal: '日本宮本哲也設計的邏輯計算遊戲，結合數獨推理與四則運算，讓孩子主動愛上動腦算數。',
    steps: [
      { heading: '先找只有 1 格的「免費格」', detail: '沒有運算符號、只有單一數字的粗框（例如「3」），該格直接填 3。' },
      { heading: '再找條件唯一的粗框', detail: '例如 3×3 中「5+」只能由 2 和 3 組成；「2-」表示兩格相減（大減小）等於 2。' },
      { heading: '用每行每列不重複排除', detail: '3×3 每行每列都必須剛好有 1、2、3 各一個（4×4 則是 1～4 各一個），交叉推導填滿全部格子。' },
    ],
    exampleTitle: '範例：3×3 方陣（每行每列填入 1、2、3）',
    exampleLines: [
      '若兩格粗框標示「1-」，可能組合為 (1,2) 或 (2,3)。',
      '若同一列已經出現 3，就能確定這兩格一定是 1 和 2！',
    ],
    parentTip: '請從「入門 3×3 加減謎題」開始，先讓孩子體驗秒解的成就感，再挑戰 4×4 與乘法模式。',
  },
  {
    toolId: 'number-pyramid',
    title: '算式金字塔（Number Pyramid）',
    country: '德國 / 瑞士',
    shortRule: '每一塊磚塊的數字，都等於它正下方相鄰兩塊磚塊相加的和。',
    goal: '歐洲國小最經典的計算教具，一層一層往上加或逆向挖空反推減法，同時訓練耐心與驗算習慣。',
    steps: [
      { heading: '標準加法模式（由下往上）', detail: '把最底層相鄰的兩格相加，填入正上方那格；重複往上算直到頂層。' },
      { heading: '混合挖空逆推模式（由上往下）', detail: '若上方格子已知、下方缺一格，就用「上方數 − 下方已知數」算出空格。' },
      { heading: '全部填完後驗算', detail: '任選一塊磚頭檢查「左下 + 右下」是否等於它自己，確認完全正確！' },
    ],
    exampleTitle: '範例：3 層金字塔',
    exampleLines: [
      '底層已知 [3, 5, 2] → 中層左格 3+5=8，中層右格 5+2=7。',
      '頂層 = 8 + 7 = 15。',
    ],
    parentTip: '線上練習時按 Enter 會自動照「標準由下往上／逆推由上往下」的正確解題順序跳格，算錯可直接按 Backspace 退回修改！',
  },
];

const GUIDE_BY_ID: Record<string, InternationalToolGuide> = Object.fromEntries(
  INTERNATIONAL_TOOL_GUIDES.map((g) => [g.toolId, g]),
);

export function getInternationalGuideById(toolId: string): InternationalToolGuide | null {
  return GUIDE_BY_ID[toolId] ?? null;
}
