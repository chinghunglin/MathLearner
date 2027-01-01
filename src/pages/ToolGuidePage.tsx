import React, { useEffect, useState } from 'react';
import { ToolTutorialDiagram } from '../components/CoreTutorialDiagrams';
import { getInternationalGuideById } from '../data/internationalGuides';
import { getToolTutorialById } from '../data/toolTutorials';

interface ToolGuidePageProps {
  toolId: string;
}

const SPEED_OPTIONS_SECONDS = [5, 10, 30, 60] as const;

function formatStepTextWithLineBreaks(text: string): string {
  return text.replace(/([；;])\s*/g, '$1\n').trim();
}

export const ToolGuidePage: React.FC<ToolGuidePageProps> = ({ toolId }) => {
  const tutorial = getToolTutorialById(toolId);
  const internationalGuide = getInternationalGuideById(toolId);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [autoPlaying, setAutoPlaying] = useState<boolean>(false);
  const [speedSec, setSpeedSec] = useState<number>(5);

  const totalSteps = tutorial?.steps.length ?? 0;
  const lastIndex = Math.max(0, totalSteps - 1);

  useEffect(() => {
    setStepIndex(0);
    setAutoPlaying(false);
  }, [toolId]);

  useEffect(() => {
    if (!autoPlaying || totalSteps <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= lastIndex) {
          setAutoPlaying(false);
          return lastIndex;
        }
        return prev + 1;
      });
    }, speedSec * 1000);
    return () => window.clearInterval(timer);
  }, [autoPlaying, speedSec, totalSteps, lastIndex]);

  if (!tutorial || totalSteps === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-center">
        <h1 className="text-xl font-extrabold text-slate-900">找不到此工具的教學模式</h1>
        <a
          href="#/"
          className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
        >
          回到數學工具首頁
        </a>
      </main>
    );
  }

  const currentStep = tutorial.steps[Math.min(stepIndex, lastIndex)];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === lastIndex;

  const jumpToStep = (nextIndex: number) => {
    setAutoPlaying(false);
    setStepIndex(Math.max(0, Math.min(lastIndex, nextIndex)));
  };

  const handleToggleAutoPlay = () => {
    if (autoPlaying) {
      setAutoPlaying(false);
      return;
    }
    if (isLast) {
      setStepIndex(0);
    }
    setAutoPlaying(true);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <a
          href={`#/tools/${tutorial.toolId}`}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          ← 返回「{tutorial.title}」
        </a>
        <a
          href={`#/tools/${tutorial.toolId}`}
          className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-teal-800"
        >
          立即開始練習 →
        </a>
      </div>

      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <header className="border-b border-slate-100 pb-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {internationalGuide && (
              <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                參考國家：{internationalGuide.country}
              </span>
            )}
            <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
              互動步驟教學模式
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{tutorial.title}</h1>
          <p className="mt-2 text-base leading-relaxed font-semibold text-slate-700">
            核心規則：{tutorial.summary}
          </p>
          {internationalGuide && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              學習目標：{internationalGuide.goal}
            </p>
          )}
        </header>

        <section className="space-y-5 rounded-2xl border-2 border-teal-200 bg-teal-50/40 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-extrabold text-teal-950">{tutorial.exampleLabel}</span>
            <span className="rounded-full bg-teal-700 px-3 py-1 text-sm font-extrabold text-white">
              步驟 {stepIndex + 1} / {totalSteps}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
            <button
              type="button"
              onClick={() => jumpToStep(0)}
              disabled={isFirst}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              第一步
            </button>
            <button
              type="button"
              onClick={() => jumpToStep(stepIndex - 1)}
              disabled={isFirst}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              上一步
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleAutoPlay}
                className={`cursor-pointer rounded-xl px-5 py-2 text-sm font-extrabold text-white shadow-sm transition ${
                  autoPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-teal-700 hover:bg-teal-800'
                }`}
              >
                {autoPlaying ? '暫停播放' : '自動播放'}
              </button>
              <select
                aria-label="自動播放速度"
                value={speedSec}
                onChange={(e) => setSpeedSec(Number(e.target.value))}
                className="cursor-pointer rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 focus:border-teal-600 focus:outline-none"
              >
                {SPEED_OPTIONS_SECONDS.map((sec) => (
                  <option key={sec} value={sec}>
                    每 {sec} 秒
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => jumpToStep(stepIndex + 1)}
              disabled={isLast}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              下一步
            </button>
            <button
              type="button"
              onClick={() => jumpToStep(lastIndex)}
              disabled={isLast}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              最後一步
            </button>
          </div>

          <div className="grid items-center gap-6 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
            <div className="flex w-full items-center justify-center [&_svg]:h-auto [&_svg]:max-h-64 [&_svg]:w-full">
              <ToolTutorialDiagram toolId={tutorial.toolId} stepIndex={stepIndex} />
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white">
                  {stepIndex + 1}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900">{currentStep.heading}</h2>
              </div>
              <p className="whitespace-pre-line text-base leading-relaxed text-slate-700">
                {formatStepTextWithLineBreaks(currentStep.detail)}
              </p>
              {currentStep.formula && (
                <div className="whitespace-pre-line rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-mono text-base font-extrabold text-amber-950">
                  {formatStepTextWithLineBreaks(currentStep.formula)}
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {tutorial.steps.map((step, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={step.heading}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-teal-600 bg-white ring-2 ring-teal-600/20'
                      : 'border-slate-200 bg-white/70 hover:border-teal-300 hover:bg-white'
                  }`}
                >
                  <div className="text-xs font-extrabold text-teal-700">步驟 {idx + 1}</div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900">{step.heading}</div>
                </button>
              );
            })}
          </div>
        </section>

        {internationalGuide && (
          <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <h2 className="text-sm font-extrabold text-amber-900">給家長的引導小撇步</h2>
            <p className="mt-1 text-sm leading-relaxed text-amber-950">
              {internationalGuide.parentTip}
            </p>
          </section>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <a
            href="#/"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            回首頁看其他工具
          </a>
          <a
            href={`#/tools/${tutorial.toolId}`}
            className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-teal-800"
          >
            前往「{tutorial.title}」練習 →
          </a>
        </div>
      </article>
    </main>
  );
};
