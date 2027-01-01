import React, { useEffect, useMemo, useState } from 'react';
import { buildAnswerUrl, decodeVerticalCode } from '../core/codec';
import { decodeGenericCode } from '../core/tools/registry';
import { GenericMathProblem } from '../core/tools/toolTypes';
import { VerticalProblem, WorksheetFontSize } from '../core/types';
import { generateVerticalProblems } from '../core/verticalAddSub';
import { CodeScannerModal } from '../components/CodeScannerModal';
import { GenericWorksheetSheet } from '../components/GenericWorksheetSheet';
import { MathVisualRenderer } from '../components/MathVisualRenderers';
import { VerticalProblemCard } from '../components/VerticalProblemCard';
import { WorksheetSheet } from '../components/WorksheetSheet';

interface AnswerLookupPageProps {
  initialCode: string;
  uiFontSize: WorksheetFontSize;
  digitSpacingPct?: number;
  printMarginMm?: number;
  barcodeWidthPx?: number;
  qrCodeSizePx?: number;
  barcodeQrGapPx?: number;
  onCodeChange: (featureCode: string) => void;
}

type AnswerDisplayTab = 'compact' | 'sheet';

function getCurrentOriginBase(): string {
  if (typeof window === 'undefined') {
    return 'https://math-learner.local';
  }
  return `${window.location.origin}${window.location.pathname.replace(/\/index\.html$/, '')}`;
}

export const AnswerLookupPage: React.FC<AnswerLookupPageProps> = ({
  initialCode,
  uiFontSize,
  digitSpacingPct,
  printMarginMm,
  barcodeWidthPx,
  qrCodeSizePx,
  barcodeQrGapPx,
  onCodeChange,
}) => {
  const [inputCode, setInputCode] = useState<string>(initialCode);
  const [activeCode, setActiveCode] = useState<string>(initialCode);
  const [displayTab, setDisplayTab] = useState<AnswerDisplayTab>('compact');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [scannerOpen, setScannerOpen] = useState<boolean>(false);

  useEffect(() => {
    if (initialCode) {
      setInputCode(initialCode);
      setActiveCode(initialCode);
    }
  }, [initialCode]);

  const decodedVertical = useMemo(() => decodeVerticalCode(activeCode), [activeCode]);
  const decodedGeneric = useMemo(
    () => (decodedVertical ? null : decodeGenericCode(activeCode)),
    [activeCode, decodedVertical],
  );

  const verticalProblems = useMemo<VerticalProblem[]>(
    () => (decodedVertical ? generateVerticalProblems(decodedVertical.config) : []),
    [decodedVertical],
  );

  const genericProblems = useMemo<GenericMathProblem[]>(
    () =>
      decodedGeneric
        ? decodedGeneric.spec.generate(
            decodedGeneric.config.mode,
            decodedGeneric.config.level,
            decodedGeneric.config.count,
            decodedGeneric.config.seed,
          )
        : [],
    [decodedGeneric],
  );

  const featureCode = decodedVertical?.featureCode ?? decodedGeneric?.featureCode ?? '';
  const hasValidResult = Boolean(decodedVertical || decodedGeneric);
  const answerUrl = useMemo(
    () => (featureCode ? buildAnswerUrl(getCurrentOriginBase(), featureCode) : ''),
    [featureCode],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCode(inputCode);
    const parsedCode =
      decodeVerticalCode(inputCode)?.featureCode ?? decodeGenericCode(inputCode)?.featureCode;
    if (parsedCode) {
      onCodeChange(parsedCode);
    }
  };

  const handleDetected = (code: string) => {
    setInputCode(code);
    setActiveCode(code);
    onCodeChange(code);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 print:m-0 print:max-w-none print:p-0">
      <section
        data-ui-font={uiFontSize}
        className="tool-settings-panel no-print mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">掃碼 / 特徵碼對答案</h1>
            <p className="text-xs text-slate-500">
              純本機確定性演算法計算，支援離線掃描全部 27 種數學工具的 QR Code 與 Code 128 條碼。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="cursor-pointer rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-teal-800"
          >
            開啟鏡頭掃描
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="輸入特徵碼（例如 V1-VA-... 或 V1-VM-...）或貼上 QR 網址"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700"
          >
            產生答案卷
          </button>
        </form>

        {activeCode && !hasValidResult && (
          <div className="mt-3 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
            無法辨識此特徵碼，請確認格式是否完整。
          </div>
        )}
      </section>

      {hasValidResult && (
        <>
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-slate-200 p-1">
              <button
                type="button"
                onClick={() => setDisplayTab('compact')}
                className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-bold transition ${
                  displayTab === 'compact' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                精簡清單（手機好批改）
              </button>
              <button
                type="button"
                onClick={() => setDisplayTab('sheet')}
                className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-bold transition ${
                  displayTab === 'sheet' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                完整答案卷
              </button>
            </div>

            {displayTab === 'sheet' && (
              <button
                type="button"
                onClick={() => window.print()}
                className="cursor-pointer rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
              >
                列印解答卷
              </button>
            )}
          </div>

          {decodedVertical && displayTab === 'compact' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">
                  直式加減・共 {verticalProblems.length} 題（點擊展開直式過程）
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-600">
                  {featureCode}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {verticalProblems.map((problem) => {
                  const isExpanded = expandedIndex === problem.index;
                  return (
                    <div
                      key={problem.index}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 transition hover:border-teal-300"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedIndex(isExpanded ? null : problem.index)}
                        className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-teal-100 px-1.5 text-xs font-extrabold text-teal-800">
                            {problem.index}
                          </span>
                          <span className="font-mono text-sm font-semibold text-slate-700">
                            {problem.a} {problem.operator} {problem.b} =
                          </span>
                        </div>
                        <span className="font-mono text-base font-extrabold text-rose-600">
                          {problem.answer}
                        </span>
                      </button>
                      {isExpanded && (
                        <div className="border-t border-slate-200 bg-white p-3">
                          <VerticalProblemCard
                            problem={problem}
                            displayMode="vertical"
                            showGrid
                            showAnswer
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {decodedVertical && displayTab === 'sheet' && (
            <div className="overflow-x-auto pb-8 print:overflow-visible print:pb-0">
              <WorksheetSheet
                title="國小數學直式加減練習卷"
                config={decodedVertical.config}
                problems={verticalProblems}
                featureCode={featureCode}
                answerUrl={answerUrl}
                showAnswer
                digitSpacingPct={digitSpacingPct}
                printMarginMm={printMarginMm}
                barcodeWidthPx={barcodeWidthPx}
                qrCodeSizePx={qrCodeSizePx}
                barcodeQrGapPx={barcodeQrGapPx}
              />
            </div>
          )}

          {decodedGeneric && displayTab === 'compact' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">
                  {decodedGeneric.spec.title}・共 {genericProblems.length} 題
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-600">
                  {featureCode}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {genericProblems.map((p) => {
                  const isExpanded = expandedIndex === p.index;
                  return (
                    <div
                      key={p.index}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 transition hover:border-teal-300"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedIndex(isExpanded ? null : p.index)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 px-1.5 text-xs font-extrabold text-teal-800">
                            {p.index}
                          </span>
                          <span className="truncate text-sm font-semibold text-slate-700">
                            {p.prompt}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-extrabold text-rose-600">
                          {p.answerText}
                        </span>
                      </button>
                      {isExpanded && (p.visual.kind !== 'text' || p.detailText) && (
                        <div className="border-t border-slate-200 bg-white p-3 text-center">
                          {p.visual.kind !== 'text' && (
                            <MathVisualRenderer visual={p.visual} showAnswer fontSizePx={18} />
                          )}
                          {p.detailText && (
                            <p className="mt-1 text-xs font-semibold text-amber-700">
                              {p.detailText}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {decodedGeneric && displayTab === 'sheet' && (
            <div className="overflow-x-auto pb-8 print:overflow-visible print:pb-0">
              <GenericWorksheetSheet
                spec={decodedGeneric.spec}
                title={decodedGeneric.spec.defaultSheetTitle}
                subtitle={`共 ${genericProblems.length} 題`}
                problems={genericProblems}
                featureCode={featureCode}
                answerUrl={answerUrl}
                showAnswer
                showHeaderFields
                fontSizePx={18}
                colGapPx={12}
                digitSpacingPct={digitSpacingPct}
                printMarginMm={printMarginMm}
                barcodeWidthPx={barcodeWidthPx}
                qrCodeSizePx={qrCodeSizePx}
                barcodeQrGapPx={barcodeQrGapPx}
              />
            </div>
          )}
        </>
      )}

      <CodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleDetected}
      />
    </main>
  );
};
