import React, { useEffect, useMemo, useRef, useState } from 'react';
import { buildAnswerUrl, derivePageSeed } from '../core/codec';
import { splitCountIntoPages } from '../core/layoutMetrics';
import {
  focusFirstPracticeInput,
  focusNextEmptyPracticeInput,
  handlePracticeEnterKey,
} from '../core/practiceFocus';
import {
  computePracticeScore,
  getProblemCellSpecs,
  GradeMode,
  isGenericAnswerCorrect,
  isNumericAnswerCorrect,
  PracticeGradeSummary,
} from '../core/practiceGrader';
import { generateRandomSeed } from '../core/prng';
import { SiteSettings } from '../core/settings';
import { encodeGenericConfig } from '../core/tools/registry';
import { ToolSpec } from '../core/tools/toolTypes';
import { WorksheetFontSize } from '../core/types';
import { getInternationalGuideById } from '../data/internationalGuides';
import {
  GenericWorksheetPageData,
  GenericWorksheetSheet,
  resolveGenericLayout,
} from '../components/GenericWorksheetSheet';
import { PracticeToolbar } from '../components/PracticeToolbar';
import { TutorialModePanel } from '../components/TutorialModePanel';

interface GenericToolPageProps {
  spec: ToolSpec;
  siteSettings: SiteSettings;
}

type AnswerPreviewMode = 'none' | 'compact' | 'sheet';
type GenericCountMode = 'fill1' | 'fill2' | 'fill3' | 'fill4' | 'fill5' | 'custom';

const VALID_COUNT_MODES: readonly GenericCountMode[] = [
  'fill1',
  'fill2',
  'fill3',
  'fill4',
  'fill5',
  'custom',
];

function getFillPageNumber(mode: GenericCountMode): number {
  if (mode === 'fill1') return 1;
  if (mode === 'fill2') return 2;
  if (mode === 'fill3') return 3;
  if (mode === 'fill4') return 4;
  if (mode === 'fill5') return 5;
  return 0;
}

interface SavedGenericPrefs {
  mode: string;
  level: string;
  countMode: GenericCountMode;
  count: number;
  title: string;
  fontSize: WorksheetFontSize;
  showHeaderFields: boolean;
  answerView: AnswerPreviewMode;
  printWithAnswer: boolean;
}

const PANEL_WIDTH_CLASS: Record<WorksheetFontSize, string> = {
  sm: 'lg:w-80',
  md: 'lg:w-[352px]',
  lg: 'lg:w-[392px]',
  xl: 'lg:w-[432px]',
};

function loadGenericPrefs(spec: ToolSpec, defaultShowAnswer: boolean): SavedGenericPrefs {
  const defaults: SavedGenericPrefs = {
    mode: spec.defaultMode,
    level: spec.defaultLevel,
    countMode: 'fill1',
    count: spec.defaultCount,
    title: spec.defaultSheetTitle,
    fontSize: 'sm',
    showHeaderFields: true,
    answerView: defaultShowAnswer ? 'sheet' : 'none',
    printWithAnswer: false,
  };
  if (typeof window === 'undefined') {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(`math-learner-tool-prefs-${spec.code}`);
    if (!raw) return defaults;
    const p = JSON.parse(raw) as Partial<SavedGenericPrefs>;
    return {
      mode: spec.modes.some((m) => m.value === p.mode) ? p.mode! : defaults.mode,
      level: spec.levels.some((l) => l.value === p.level) ? p.level! : defaults.level,
      countMode: VALID_COUNT_MODES.includes(p.countMode as GenericCountMode)
        ? (p.countMode as GenericCountMode)
        : defaults.countMode,
      count: typeof p.count === 'number' && p.count >= 1 && p.count <= 500 ? p.count : defaults.count,
      title: typeof p.title === 'string' ? p.title : defaults.title,
      fontSize:
        p.fontSize === 'sm' || p.fontSize === 'md' || p.fontSize === 'lg' || p.fontSize === 'xl'
          ? p.fontSize
          : defaults.fontSize,
      showHeaderFields:
        typeof p.showHeaderFields === 'boolean' ? p.showHeaderFields : defaults.showHeaderFields,
      answerView: defaults.answerView,
      printWithAnswer:
        typeof p.printWithAnswer === 'boolean' ? p.printWithAnswer : defaults.printWithAnswer,
    };
  } catch {
    return defaults;
  }
}

const CompactGenericAnswers: React.FC<{ pages: GenericWorksheetPageData[] }> = ({ pages }) => (
  <div className="no-print mx-auto mt-6 max-w-[210mm] space-y-4 rounded-xl border border-rose-200 bg-white p-5 shadow-sm">
    {pages.map((page) => (
      <div key={page.pageIndex}>
        <div className="mb-3 flex items-center justify-between border-b border-rose-100 pb-2">
          <h3 className="text-base font-extrabold text-rose-700">
            精簡對答案清單{pages.length > 1 ? `（第 ${page.pageIndex + 1}/${pages.length} 頁）` : ''}
          </h3>
          <span className="font-mono text-xs text-slate-500">{page.featureCode}</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
          {page.problems.map((p) => (
            <div
              key={`${page.pageIndex}-${p.index}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <span className="font-semibold text-slate-500">#{p.index}</span>
              <span className="truncate font-mono font-extrabold text-rose-600">{p.answerText}</span>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const GenericToolPage: React.FC<GenericToolPageProps> = ({ spec, siteSettings }) => {
  const [prefs, setPrefs] = useState<SavedGenericPrefs>(() =>
    loadGenericPrefs(spec, siteSettings.defaultShowAnswerSheet),
  );
  const [seed, setSeed] = useState<number>(() => generateRandomSeed());
  const [practiceMode, setPracticeMode] = useState<boolean>(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [cellAnswers, setCellAnswers] = useState<Record<string, string>>({});
  const [gradeMode, setGradeMode] = useState<GradeMode>('none');
  const practiceAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPrefs(loadGenericPrefs(spec, siteSettings.defaultShowAnswerSheet));
    setSeed(generateRandomSeed());
  }, [spec, siteSettings.defaultShowAnswerSheet]);

  useEffect(() => {
    try {
      window.localStorage.setItem(`math-learner-tool-prefs-${spec.code}`, JSON.stringify(prefs));
    } catch {
      /* Ignore storage errors */
    }
  }, [spec.code, prefs]);

  const activeFontSizePx = siteSettings.worksheetFontScale[prefs.fontSize];
  const digitSpacingPct = siteSettings.digitSpacingPct;
  const printMarginMm = siteSettings.printMarginMm;
  const probeProblems = useMemo(
    () => spec.generate(prefs.mode, prefs.level, 12, seed),
    [spec, prefs.mode, prefs.level, seed],
  );
  const recommendedPerPage = useMemo(
    () =>
      resolveGenericLayout(
        spec,
        probeProblems,
        activeFontSizePx,
        siteSettings.worksheetColGapPx,
        printMarginMm,
        digitSpacingPct,
      ).perPage,
    [
      spec,
      probeProblems,
      activeFontSizePx,
      siteSettings.worksheetColGapPx,
      printMarginMm,
      digitSpacingPct,
    ],
  );
  const fillPages = getFillPageNumber(prefs.countMode);
  const effectiveCount =
    fillPages > 0 ? Math.min(500, recommendedPerPage * fillPages) : prefs.count;

  const worksheetPages = useMemo<GenericWorksheetPageData[]>(() => {
    const pageCounts = splitCountIntoPages(effectiveCount, recommendedPerPage);
    let offset = 0;
    return pageCounts.map((pageCount, pageIndex) => {
      const pageSeed = derivePageSeed(seed, pageIndex);
      const pageCode = encodeGenericConfig({
        code: spec.code,
        mode: prefs.mode,
        level: prefs.level,
        count: pageCount,
        seed: pageSeed,
      });
      const pageData: GenericWorksheetPageData = {
        pageIndex,
        featureCode: pageCode,
        answerUrl: buildAnswerUrl(siteSettings.qrBaseUrl, pageCode),
        problems: spec.generate(prefs.mode, prefs.level, pageCount, pageSeed),
        globalStartIndex: offset,
      };
      offset += pageCount;
      return pageData;
    });
  }, [spec, prefs.mode, prefs.level, effectiveCount, recommendedPerPage, seed, siteSettings.qrBaseUrl]);

  const featureCode = worksheetPages[0]?.featureCode ?? '';
  const answerUrl = worksheetPages[0]?.answerUrl ?? '';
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
    setCellAnswers({});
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
    const allCells = worksheetPages.flatMap((page) =>
      page.problems.flatMap((p) =>
        getProblemCellSpecs({ ...p, index: page.globalStartIndex + p.index }),
      ),
    );
    if (allCells.length > 0) {
      let answered = 0;
      let correct = 0;
      for (const cell of allCells) {
        const val = cellAnswers[cell.key] ?? '';
        if (val.trim()) {
          answered += 1;
        }
        if (isNumericAnswerCorrect(val, cell.expected)) {
          correct += 1;
        }
      }
      return {
        total: allCells.length,
        answered,
        correct,
        score: computePracticeScore(correct, allCells.length),
        unitLabel: '格',
      };
    }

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
        if (isGenericAnswerCorrect(val, p.answerText)) {
          correct += 1;
        }
      }
    }
    return {
      total,
      answered,
      correct,
      score: computePracticeScore(correct, total),
      unitLabel: '題',
    };
  }, [worksheetPages, userAnswers, cellAnswers]);

  const handleAnswerChange = (index: number, value: string) => {
    setUserAnswers((prev) => ({ ...prev, [index]: value }));
    if (gradeMode === 'full') {
      setGradeMode('none');
    }
  };

  const handleCellChange = (cellKey: string, value: string) => {
    setCellAnswers((prev) => ({ ...prev, [cellKey]: value }));
    if (gradeMode === 'full') {
      setGradeMode('none');
    }
  };

  const modeLabel = spec.modes.find((m) => m.value === prefs.mode)?.label ?? '';
  const levelLabel = spec.levels.find((l) => l.value === prefs.level)?.label ?? '';
  const subtitle = `${modeLabel}・${levelLabel}・共 ${effectiveCount} 題`;
  const internationalGuide = getInternationalGuideById(spec.id);

  useEffect(() => {
    const mainTitle = spec.title.replace(/（[^）]*）$/u, '').trim() || spec.title;
    document.title = modeLabel
      ? `學數研究-${mainTitle}-${modeLabel}`
      : `學數研究-${mainTitle}`;
  }, [spec.title, modeLabel]);

  const updatePref = <K extends keyof SavedGenericPrefs>(key: K, val: SavedGenericPrefs[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: val }));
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
              <h1 className="text-lg font-extrabold text-slate-900">{spec.title}</h1>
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
                  onClick={() => setSeed(generateRandomSeed())}
                  className="cursor-pointer rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
                >
                  換新題目
                </button>
              </div>
            </div>

            <TutorialModePanel toolId={spec.id} />

            {internationalGuide && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">
                <p className="font-medium">{internationalGuide.shortRule}</p>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">練習題型</label>
            <div className="grid grid-cols-1 gap-1.5">
              {spec.modes.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => updatePref('mode', m.value)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-left text-xs font-bold ${
                    prefs.mode === m.value
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">難度等級</label>
            <select
              value={prefs.level}
              onChange={(e) => updatePref('level', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
            >
              {spec.levels.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600">題數設定</label>
              <span className="text-[11px] font-bold text-teal-700">共 {effectiveCount} 題</span>
            </div>
            <select
              value={prefs.countMode}
              onChange={(e) => {
                const nextMode = e.target.value as GenericCountMode;
                setPrefs((prev) => ({
                  ...prev,
                  countMode: nextMode,
                  count: nextMode === 'custom' ? effectiveCount : prev.count,
                }));
              }}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold"
            >
              {([1, 2, 3, 4, 5] as const).map((pages) => (
                <option key={pages} value={`fill${pages}`}>
                  填滿 {pages} 頁（{Math.min(500, recommendedPerPage * pages)} 題）
                </option>
              ))}
              <option value="custom">自訂題數</option>
            </select>
            {prefs.countMode === 'custom' && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={1}
                  value={prefs.count}
                  onChange={(e) => {
                    const n = Number.parseInt(e.target.value, 10);
                    if (Number.isInteger(n) && n >= 1 && n <= 500) {
                      setPrefs((prev) => ({ ...prev, countMode: 'custom', count: n }));
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm font-bold"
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
                  onClick={() => updatePref('fontSize', size)}
                  className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold ${
                    prefs.fontSize === size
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
              value={prefs.title}
              onChange={(e) => updatePref('title', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          <div className="space-y-2 text-xs font-semibold text-slate-700">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={prefs.showHeaderFields}
                onChange={(e) => updatePref('showHeaderFields', e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              列印班級 / 姓名 / 得分欄
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={prefs.printWithAnswer}
                onChange={(e) => updatePref('printWithAnswer', e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              列印時同時附帶紙本解答卷
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-600">網頁答案預覽模式</label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ['none', '隱藏'],
                  ['compact', '精簡清單'],
                  ['sheet', '完整答案卷'],
                ] as [AnswerPreviewMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updatePref('answerView', mode)}
                  className={`cursor-pointer rounded-lg py-1.5 text-xs font-bold ${
                    prefs.answerView === mode
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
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
              setCellAnswers({});
              setGradeMode('none');
              requestAnimationFrame(() => focusFirstPracticeInput(practiceAreaRef.current));
            }}
          />

          <GenericWorksheetSheet
            spec={spec}
            title={prefs.title}
            subtitle={subtitle}
            problems={problems}
            pages={worksheetPages}
            featureCode={featureCode}
            answerUrl={answerUrl}
            showAnswer={false}
            showHeaderFields={prefs.showHeaderFields}
            fontSizePx={activeFontSizePx}
            colGapPx={siteSettings.worksheetColGapPx}
            digitSpacingPct={digitSpacingPct}
            printMarginMm={printMarginMm}
            barcodeWidthPx={siteSettings.barcodeWidthPx}
            qrCodeSizePx={siteSettings.qrCodeSizePx}
            barcodeQrGapPx={siteSettings.barcodeQrGapPx}
            practiceMode={practiceMode}
            userAnswers={userAnswers}
            cellAnswers={cellAnswers}
            gradeMode={gradeMode}
            score={gradeMode === 'full' ? gradeSummary.score : null}
            onUserAnswerChange={handleAnswerChange}
            onCellAnswerChange={handleCellChange}
          />

          {prefs.answerView === 'compact' && <CompactGenericAnswers pages={worksheetPages} />}

          {(prefs.answerView === 'sheet' || prefs.printWithAnswer) && (
            <div className={prefs.printWithAnswer ? '' : 'no-print'}>
              <GenericWorksheetSheet
                spec={spec}
                title={prefs.title}
                subtitle={subtitle}
                problems={problems}
                pages={worksheetPages}
                featureCode={featureCode}
                answerUrl={answerUrl}
                showAnswer
                showDetailedSteps
                showHeaderFields={prefs.showHeaderFields}
                fontSizePx={activeFontSizePx}
                colGapPx={siteSettings.worksheetColGapPx}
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
