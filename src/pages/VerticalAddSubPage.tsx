import React, { useEffect, useMemo, useRef, useState } from 'react';
import { buildAnswerUrl, derivePageSeed, encodeVerticalConfig } from '../core/codec';
import {
  computeCountForPages,
  computePageCapacity,
  splitCountIntoPages,
} from '../core/layoutMetrics';
import {
  focusFirstPracticeInput,
  focusNextEmptyPracticeInput,
  handlePracticeEnterKey,
} from '../core/practiceFocus';
import {
  computePracticeScore,
  GradeMode,
  isNumericAnswerCorrect,
  PracticeGradeSummary,
} from '../core/practiceGrader';
import { generateRandomSeed } from '../core/prng';
import { SiteSettings } from '../core/settings';
import {
  AnswerPreviewMode,
  CountMode,
  loadVerticalPrefs,
  saveVerticalPrefs,
} from '../core/verticalPrefs';
import {
  CarryBorrowMode,
  DEFAULT_VERTICAL_CONFIG,
  DigitCount,
  DisplayMode,
  OperationMode,
  VerticalAddSubConfig,
  WorksheetFontSize,
} from '../core/types';
import { generateVerticalProblems } from '../core/verticalAddSub';
import { PracticeToolbar } from '../components/PracticeToolbar';
import { TutorialModePanel } from '../components/TutorialModePanel';
import { VerticalWorksheetPageData, WorksheetSheet } from '../components/WorksheetSheet';

interface VerticalAddSubPageProps {
  siteSettings: SiteSettings;
  onUpdateSiteSettings: (next: SiteSettings) => void;
}

interface GradePreset {
  grade: string;
  desc: string;
  patch: Partial<VerticalAddSubConfig>;
}

const LOWER_GRADE_PRESETS: GradePreset[] = [
  { grade: '一年級', desc: '1～2位不進退', patch: { digitsA: 2, digitsB: 1, carryBorrow: 'none', operation: 'mix' } },
  { grade: '二年級', desc: '2位數進退位', patch: { digitsA: 2, digitsB: 2, carryBorrow: 'required', operation: 'mix' } },
  { grade: '三年級', desc: '3位連續退位', patch: { digitsA: 3, digitsB: 3, carryBorrow: 'chain', operation: 'sub' } },
];

const UPPER_GRADE_PRESETS: GradePreset[] = [
  { grade: '四年級', desc: '4位數混合', patch: { digitsA: 4, digitsB: 4, carryBorrow: 'any', operation: 'mix' } },
  { grade: '五年級', desc: '4位必須進退', patch: { digitsA: 4, digitsB: 4, carryBorrow: 'required', operation: 'mix' } },
  { grade: '六年級', desc: '4位連續進退', patch: { digitsA: 4, digitsB: 4, carryBorrow: 'chain', operation: 'mix' } },
];

interface CompactAnswerGridProps {
  pages: VerticalWorksheetPageData[];
}

const CompactAnswerGrid: React.FC<CompactAnswerGridProps> = ({ pages }) => (
  <div className="no-print mx-auto mt-6 max-w-[210mm] space-y-4 rounded-xl border border-rose-200 bg-white p-5 shadow-sm">
    {pages.map((page) => (
      <div key={page.pageIndex}>
        <div className="mb-3 flex items-center justify-between border-b border-rose-100 pb-2">
          <h3 className="text-base font-extrabold text-rose-700">
            精簡對答案清單{pages.length > 1 ? `（第 ${page.pageIndex + 1}/${pages.length} 頁）` : ''}
          </h3>
          <span className="font-mono text-xs text-slate-500">{page.featureCode}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {page.problems.map((p) => (
            <div
              key={`${page.pageIndex}-${p.index}`}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <span className="font-semibold text-slate-500">#{p.index}</span>
              <span className="font-mono font-extrabold text-rose-600">{p.answer}</span>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const OPERATION_SUBTYPE_LABELS: Record<OperationMode, string> = {
  add: '純加法',
  sub: '純減法',
  mix: '加減混合',
};

const PANEL_WIDTH_CLASS: Record<WorksheetFontSize, string> = {
  sm: 'lg:w-80',
  md: 'lg:w-[352px]',
  lg: 'lg:w-[392px]',
  xl: 'lg:w-[432px]',
};

export const VerticalAddSubPage: React.FC<VerticalAddSubPageProps> = ({
  siteSettings,
  onUpdateSiteSettings,
}) => {
  const [initialPrefs] = useState(() => loadVerticalPrefs());
  const [config, setConfig] = useState<VerticalAddSubConfig>(() => ({
    ...DEFAULT_VERTICAL_CONFIG,
    operation: initialPrefs.operation,
    digitsA: initialPrefs.digitsA,
    digitsB: initialPrefs.digitsB,
    carryBorrow: initialPrefs.carryBorrow,
    displayMode: initialPrefs.displayMode,
    showGrid: initialPrefs.showGrid,
    showHeaderFields: initialPrefs.showHeaderFields,
    seed: generateRandomSeed(),
  }));
  const [title, setTitle] = useState<string>(initialPrefs.title);
  const [fontSize, setFontSize] = useState<WorksheetFontSize>(initialPrefs.fontSize);
  const [countMode, setCountMode] = useState<CountMode>(initialPrefs.countMode);
  const [customCountInput, setCustomCountInput] = useState<string>(initialPrefs.customCountInput);
  const [answerView, setAnswerView] = useState<AnswerPreviewMode>(() =>
    siteSettings.defaultShowAnswerSheet ? 'sheet' : 'none',
  );
  const [printWithAnswer, setPrintWithAnswer] = useState<boolean>(initialPrefs.printWithAnswer);
  const [practiceMode, setPracticeMode] = useState<boolean>(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [gradeMode, setGradeMode] = useState<GradeMode>('none');
  const practiceAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = `學數研究-直式加減練習-${OPERATION_SUBTYPE_LABELS[config.operation]}`;
  }, [config.operation]);

  useEffect(() => {
    saveVerticalPrefs({
      operation: config.operation,
      digitsA: config.digitsA,
      digitsB: config.digitsB,
      carryBorrow: config.carryBorrow,
      displayMode: config.displayMode,
      showGrid: config.showGrid,
      showHeaderFields: config.showHeaderFields,
      title,
      fontSize,
      countMode,
      customCountInput,
      answerView,
      printWithAnswer,
    });
  }, [
    config.operation,
    config.digitsA,
    config.digitsB,
    config.carryBorrow,
    config.displayMode,
    config.showGrid,
    config.showHeaderFields,
    title,
    fontSize,
    countMode,
    customCountInput,
    answerView,
    printWithAnswer,
  ]);

  const qrBaseUrl = siteSettings.qrBaseUrl;
  const activeFontSizePx = siteSettings.worksheetFontScale[fontSize];
  const colGapPx = siteSettings.worksheetColGapPx;
  const digitSpacingPct = siteSettings.digitSpacingPct;
  const printMarginMm = siteSettings.printMarginMm;
  const maxDigits = Math.max(config.digitsA, config.digitsB);
  const pageMetrics = useMemo(
    () =>
      computePageCapacity(
        maxDigits,
        activeFontSizePx,
        config.displayMode,
        colGapPx,
        printMarginMm,
        digitSpacingPct,
      ),
    [maxDigits, activeFontSizePx, config.displayMode, colGapPx, printMarginMm, digitSpacingPct],
  );

  const effectiveCount = useMemo(() => {
    if (countMode === 'fill1') return computeCountForPages(pageMetrics, 1);
    if (countMode === 'fill2') return computeCountForPages(pageMetrics, 2);
    if (countMode === 'fill3') return computeCountForPages(pageMetrics, 3);
    if (countMode === 'fill4') return computeCountForPages(pageMetrics, 4);
    if (countMode === 'fill5') return computeCountForPages(pageMetrics, 5);
    const parsed = Number.parseInt(customCountInput, 10);
    if (!Number.isInteger(parsed)) {
      return 20;
    }
    return Math.min(500, Math.max(1, parsed));
  }, [countMode, pageMetrics, customCountInput]);

  const effectiveConfig = useMemo<VerticalAddSubConfig>(
    () => ({ ...config, count: effectiveCount }),
    [config, effectiveCount],
  );

  const setQrBaseUrl = (nextUrl: string) => {
    onUpdateSiteSettings({ ...siteSettings, qrBaseUrl: nextUrl });
  };

  const worksheetPages = useMemo<VerticalWorksheetPageData[]>(() => {
    const pageCounts = splitCountIntoPages(effectiveCount, pageMetrics.perFirstPage);
    let offset = 0;
    return pageCounts.map((pageCount, pageIndex) => {
      const pageConfig: VerticalAddSubConfig = {
        ...effectiveConfig,
        count: pageCount,
        seed: derivePageSeed(effectiveConfig.seed, pageIndex),
      };
      const pageCode = encodeVerticalConfig(pageConfig);
      const pageData: VerticalWorksheetPageData = {
        pageIndex,
        featureCode: pageCode,
        answerUrl: buildAnswerUrl(qrBaseUrl, pageCode),
        problems: generateVerticalProblems(pageConfig),
        globalStartIndex: offset,
      };
      offset += pageCount;
      return pageData;
    });
  }, [effectiveConfig, effectiveCount, pageMetrics.perFirstPage, qrBaseUrl]);

  const featureCode = worksheetPages[0]?.featureCode ?? encodeVerticalConfig(effectiveConfig);
  const answerUrl = worksheetPages[0]?.answerUrl ?? buildAnswerUrl(qrBaseUrl, featureCode);
  const problems = useMemo(
    () => worksheetPages.flatMap((page) => page.problems),
    [worksheetPages],
  );
  const pagesSignature = useMemo(
    () => worksheetPages.map((page) => page.featureCode).join('|'),
    [worksheetPages],
  );

  useEffect(() => {
    setUserAnswers({});
    setGradeMode('none');
  }, [pagesSignature]);

  useEffect(() => {
    if (!practiceMode) {
      return;
    }
    const rafId = requestAnimationFrame(() => focusFirstPracticeInput(practiceAreaRef.current));
    return () => cancelAnimationFrame(rafId);
  }, [practiceMode, pagesSignature]);

  const gradeSummary = useMemo<PracticeGradeSummary>(() => {
    let total = 0;
    let answered = 0;
    let correct = 0;
    for (const page of worksheetPages) {
      for (const p of page.problems) {
        total += 1;
        const val = userAnswers[page.globalStartIndex + p.index] ?? '';
        if (val.trim()) {
          answered += 1;
        }
        if (isNumericAnswerCorrect(val, p.answer)) {
          correct += 1;
        }
      }
    }
    return {
      total,
      answered,
      correct,
      score: computePracticeScore(correct, total),
    };
  }, [worksheetPages, userAnswers]);

  const handleAnswerChange = (index: number, value: string) => {
    setUserAnswers((prev) => ({ ...prev, [index]: value }));
    if (gradeMode === 'full') {
      setGradeMode('none');
    }
  };

  const updateConfig = <K extends keyof VerticalAddSubConfig>(
    key: K,
    value: VerticalAddSubConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const regenerateSeed = () => {
    setConfig((prev) => ({ ...prev, seed: generateRandomSeed() }));
  };

  const applyPreset = (patch: Partial<VerticalAddSubConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch, seed: generateRandomSeed() }));
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 print:m-0 print:max-w-none print:p-0">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start print:block">
        <aside
          data-ui-font={siteSettings.uiFontSize}
          className={`tool-settings-panel no-print w-full shrink-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-20 ${PANEL_WIDTH_CLASS[siteSettings.uiFontSize]}`}
        >
          <div className="border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-lg font-extrabold text-slate-900">直式加減設定</h1>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="cursor-pointer rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
                >
                  列印
                </button>
                <button
                  type="button"
                  onClick={regenerateSeed}
                  className="cursor-pointer rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
                >
                  換新題目
                </button>
              </div>
            </div>
            <TutorialModePanel toolId="vertical-add-sub" />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">年級快捷預設</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[LOWER_GRADE_PRESETS, UPPER_GRADE_PRESETS].map((column, colIdx) => (
                <div key={colIdx} className="space-y-1.5">
                  {column.map((preset) => (
                    <button
                      key={preset.grade}
                      type="button"
                      onClick={() => applyPreset(preset.patch)}
                      className="flex w-full cursor-pointer flex-col rounded-lg border border-slate-200 px-2.5 py-1.5 text-left transition hover:border-teal-400 hover:bg-teal-50"
                    >
                      <span className="font-bold text-slate-800">{preset.grade}</span>
                      <span className="text-[11px] font-medium text-slate-500">{preset.desc}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">運算類型</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['add', '純加法'],
                  ['sub', '純減法'],
                  ['mix', '加減混合'],
                ] as [OperationMode, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => updateConfig('operation', val)}
                  className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold ${
                    config.operation === val
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">第一數位數</label>
              <select
                value={config.digitsA}
                onChange={(e) => updateConfig('digitsA', Number(e.target.value) as DigitCount)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} 位數
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">第二數位數</label>
              <select
                value={config.digitsB}
                onChange={(e) => updateConfig('digitsB', Number(e.target.value) as DigitCount)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} 位數
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">進位 / 退位難度</label>
            <select
              value={config.carryBorrow}
              onChange={(e) => updateConfig('carryBorrow', e.target.value as CarryBorrowMode)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
            >
              <option value="any">隨機（不限制）</option>
              <option value="none">不進位 / 不退位</option>
              <option value="required">必須進位 / 退位</option>
              <option value="chain">連續進位 / 連續退位（如 300-158）</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">題目格式</label>
            <select
              value={config.displayMode}
              onChange={(e) => updateConfig('displayMode', e.target.value as DisplayMode)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
            >
              <option value="vertical">直式已列好</option>
              <option value="horizontal">橫式（自行列直式）</option>
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600">題數設定</label>
              <span className="text-[11px] font-bold text-teal-700">共 {effectiveCount} 題</span>
            </div>
            <select
              value={countMode}
              onChange={(e) => setCountMode(e.target.value as CountMode)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
            >
              <option value="fill1">填滿 1 頁（{computeCountForPages(pageMetrics, 1)} 題）</option>
              <option value="fill2">填滿 2 頁（{computeCountForPages(pageMetrics, 2)} 題）</option>
              <option value="fill3">填滿 3 頁（{computeCountForPages(pageMetrics, 3)} 題）</option>
              <option value="fill4">填滿 4 頁（{computeCountForPages(pageMetrics, 4)} 題）</option>
              <option value="fill5">填滿 5 頁（{computeCountForPages(pageMetrics, 5)} 題）</option>
              <option value="custom">自訂題數</option>
            </select>
            {countMode === 'custom' && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={1}
                  inputMode="numeric"
                  value={customCountInput}
                  onChange={(e) => setCustomCountInput(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold"
                  placeholder="輸入 1～500"
                />
                <span className="shrink-0 text-xs font-bold text-slate-500">題（1～500）</span>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">
              題目字體大小（{activeFontSizePx}px）
            </label>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  ['sm', '小'],
                  ['md', '中'],
                  ['lg', '大'],
                  ['xl', '特大'],
                ] as [WorksheetFontSize, string][]
              ).map(([size, label]) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFontSize(size)}
                  title={`${siteSettings.worksheetFontScale[size]}px`}
                  className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold ${
                    fontSize === size
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">考卷標題</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          <div className="space-y-2 text-xs font-semibold text-slate-700">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={config.showGrid}
                onChange={(e) => updateConfig('showGrid', e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              顯示位值對齊方格線
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={config.showHeaderFields}
                onChange={(e) => updateConfig('showHeaderFields', e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              列印班級 / 姓名 / 得分欄
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={printWithAnswer}
                onChange={(e) => setPrintWithAnswer(e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              列印時同時附帶紙本解答卷（第 2 頁）
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">網頁答案預覽模式</label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ['none', '隱藏'],
                  ['compact', '精簡清單'],
                  ['sheet', '完整直式'],
                ] as [AnswerPreviewMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAnswerView(mode)}
                  className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold ${
                    answerView === mode
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">QR Code 基底網址</label>
            <input
              type="text"
              value={qrBaseUrl}
              onChange={(e) => setQrBaseUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-600"
              placeholder="https://your-site.pages.dev"
            />
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full cursor-pointer rounded-xl bg-teal-700 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-teal-800"
            >
              A4 列印 / 另存 PDF
            </button>
            <div className="rounded-lg bg-slate-100 p-2.5 text-center font-mono text-xs font-bold text-slate-700">
              {featureCode}
            </div>
          </div>
        </aside>

        <div
          ref={practiceAreaRef}
          onKeyDown={(e) => handlePracticeEnterKey(e, practiceAreaRef.current, () => setGradeMode('full'))}
          className="min-w-0 flex-1 overflow-x-auto pb-10 print:overflow-visible print:pb-0"
        >
          <PracticeToolbar
            enabled={practiceMode}
            gradeMode={gradeMode}
            summary={gradeSummary}
            onToggle={() => setPracticeMode((prev) => !prev)}
            onPartialGrade={() => setGradeMode('partial')}
            onResumePractice={() => {
              setGradeMode('none');
              requestAnimationFrame(() => focusNextEmptyPracticeInput(practiceAreaRef.current));
            }}
            onFullGrade={() => setGradeMode('full')}
            onClear={() => {
              setUserAnswers({});
              setGradeMode('none');
              requestAnimationFrame(() => focusFirstPracticeInput(practiceAreaRef.current));
            }}
          />

          <WorksheetSheet
            title={title}
            config={effectiveConfig}
            problems={problems}
            pages={worksheetPages}
            featureCode={featureCode}
            answerUrl={answerUrl}
            showAnswer={false}
            fontSizePx={activeFontSizePx}
            colGapPx={colGapPx}
            digitSpacingPct={digitSpacingPct}
            printMarginMm={printMarginMm}
            barcodeWidthPx={siteSettings.barcodeWidthPx}
            qrCodeSizePx={siteSettings.qrCodeSizePx}
            barcodeQrGapPx={siteSettings.barcodeQrGapPx}
            practiceMode={practiceMode}
            userAnswers={userAnswers}
            gradeMode={gradeMode}
            score={gradeMode === 'full' ? gradeSummary.score : null}
            onUserAnswerChange={handleAnswerChange}
          />

          {answerView === 'compact' && <CompactAnswerGrid pages={worksheetPages} />}

          {(answerView === 'sheet' || printWithAnswer) && (
            <div className={printWithAnswer ? '' : 'no-print'}>
              <WorksheetSheet
                title={title}
                config={effectiveConfig}
                problems={problems}
                pages={worksheetPages}
                featureCode={featureCode}
                answerUrl={answerUrl}
                showAnswer
                fontSizePx={activeFontSizePx}
                colGapPx={colGapPx}
                digitSpacingPct={digitSpacingPct}
                printMarginMm={printMarginMm}
                barcodeWidthPx={siteSettings.barcodeWidthPx}
                qrCodeSizePx={siteSettings.qrCodeSizePx}
                barcodeQrGapPx={siteSettings.barcodeQrGapPx}
                pageBreakBefore
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
