export interface MathToolItem {
  id: string;
  title: string;
  subtitle: string;
  gradeRange: string;
  category: '基礎計算' | '進階運算' | '量感與生活' | '幾何與統計';
  ready: boolean;
  route?: string;
}

export const MATH_TOOLS_CATALOG: MathToolItem[] = [
  {
    id: 'vertical-add-sub',
    title: '直式加減練習',
    subtitle: '1～4 位數直式加減、進退位與連續退位控制、附方格紙與條碼答案卷',
    gradeRange: '國小 1～4 年級',
    category: '基礎計算',
    ready: true,
    route: '#/tools/vertical-add-sub',
  },
  {
    id: 'vertical-mul-div',
    title: '直式乘除練習',
    subtitle: '多位數直式乘法、長除法與餘數練習（規劃中）',
    gradeRange: '國小 3～5 年級',
    category: '基礎計算',
    ready: false,
  },
  {
    id: 'mental-math',
    title: '口算與九九乘法',
    subtitle: '10 以內加減、整十整百、九九乘法速算（規劃中）',
    gradeRange: '國小 1～3 年級',
    category: '基礎計算',
    ready: false,
  },
  {
    id: 'four-operations',
    title: '四則混合運算',
    subtitle: '先乘除後加減與括號優先順序練習（規劃中）',
    gradeRange: '國小 4～5 年級',
    category: '進階運算',
    ready: false,
  },
  {
    id: 'fractions-decimals',
    title: '分數與小數計算',
    subtitle: '通分、約分、帶分數與小數四則運算（規劃中）',
    gradeRange: '國小 4～6 年級',
    category: '進階運算',
    ready: false,
  },
  {
    id: 'factors-multiples',
    title: '因數與倍數',
    subtitle: '最大公因數、最小公倍數與質因數分解（規劃中）',
    gradeRange: '國小 5～6 年級',
    category: '進階運算',
    ready: false,
  },
  {
    id: 'clock-time',
    title: '時鐘與時間計算',
    subtitle: '認識鐘面、經過時間與跨日換算（規劃中）',
    gradeRange: '國小 1～4 年級',
    category: '量感與生活',
    ready: false,
  },
  {
    id: 'units-coins',
    title: '單位與錢幣換算',
    subtitle: '長度、重量、容量、面積與台幣硬幣換算（規劃中）',
    gradeRange: '國小 1～5 年級',
    category: '量感與生活',
    ready: false,
  },
  {
    id: 'geometry-charts',
    title: '幾何圖形與統計表',
    subtitle: '周長面積、角度量測與長條折線圖判讀（規劃中）',
    gradeRange: '國小 3～6 年級',
    category: '幾何與統計',
    ready: false,
  },
];
