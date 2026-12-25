import React, { useEffect, useMemo, useState } from 'react';
import { buildAnswerUrl, decodeVerticalCode } from '../core/codec';
import { VerticalProblem, WorksheetFontSize } from '../core/types';
import { generateVerticalProblems } from '../core/verticalAddSub';
import { CodeScannerModal } from '../components/CodeScannerModal';
import { VerticalProblemCard } from '../components/VerticalProblemCard';
import { WorksheetSheet } from '../components/WorksheetSheet';

interface AnswerLookupPageProps {
  initialCode: string;
  uiFontSize: WorksheetFontSize;
  onCodeChange: (featureCode: string) => void;
}

type AnswerDisplayTab = 'compact' | 'sheet';

export const AnswerLookupPage: React.FC<AnswerLookupPageProps> = ({
  initialCode,
  uiFontSize,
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

  const decoded = useMemo(() => decodeVerticalCode(activeCode), [activeCode]);
  const problems = useMemo<VerticalProblem[]>(
    () => (decoded ? generateVerticalProblems(decoded.config) : []),
    [decoded],
  );

  const answerUrl = useMemo(() => {
    if (!decoded) {
      return '';
    }
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname.replace(/\/index\.html$/, '')}`
        : 'https://math-learner.local';
    return buildAnswerUrl(base, decoded.featureCode);
  }, [decoded]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCode(inputCode);
    const parsed = decodeVerticalCode(inputCode);
    if (parsed) {
      onCodeChange(parsed.featureCode);
    }
  };

  const handleDetected = (featureCode: string) => {
    setInputCode(featureCode);
    setActiveCode(featureCode);
    onCodeChange(featureCode);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <section
        data-ui-font={uiFontSize}
        className="tool-settings-panel no-print mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">掃碼 / 特徵碼對答案</h1>
            <p className="text-xs text-slate-500">
              純本機確定性演算法計算，支援離線掃描 QR Code、Code 128 條碼或手動輸入特徵碼。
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
            placeholder="輸入特徵碼（例如 V1-VA-M22AV-20-8F3A9C12）或貼上 QR 網址"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700"
          >
            產生答案卷
          </button>
        </form>

        {activeCode && !decoded && (
          <div className="mt-3 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
            無法辨識此特徵碼，請確認格式（例如 V1-VA-M22AV-20-8F3A9C12）是否完整。
          </div>
        )}
      </section>

      {decoded && (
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
                完整直式答案卷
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

          {displayTab === 'compact' ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-800">
                  共 {problems.length} 題（點擊任一題可展開直式過程與進退位標記）
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-600">
                  {decoded.featureCode}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {problems.map((problem) => {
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
          ) : (
            <div className="overflow-x-auto pb-8">
              <WorksheetSheet
                title="國小數學直式加減練習卷"
                config={decoded.config}
                problems={problems}
                featureCode={decoded.featureCode}
                answerUrl={answerUrl}
                showAnswer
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
