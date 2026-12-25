import React from 'react';
import { GuideStepDiagram } from '../components/GuideStepDiagrams';
import { getInternationalGuideById } from '../data/internationalGuides';

interface ToolGuidePageProps {
  toolId: string;
}

export const ToolGuidePage: React.FC<ToolGuidePageProps> = ({ toolId }) => {
  const guide = getInternationalGuideById(toolId);

  if (!guide) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-center">
        <h1 className="text-xl font-extrabold text-slate-900">找不到此工具的玩法教學</h1>
        <a
          href="#/"
          className="mt-4 inline-block rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
        >
          回到數學工具首頁
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <a
          href={`#/tools/${guide.toolId}`}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          ← 返回「{guide.title}」
        </a>
        <a
          href={`#/tools/${guide.toolId}`}
          className="inline-flex items-center rounded-xl bg-teal-700 px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-teal-800"
        >
          立即開始練習 →
        </a>
      </div>

      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <header className="border-b border-slate-100 pb-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              參考國家：{guide.country}
            </span>
            <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
              一步步玩法教學
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{guide.title}</h1>
          <p className="mt-2 text-sm leading-relaxed font-semibold text-slate-700">
            核心規則：{guide.shortRule}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">學習目標：{guide.goal}</p>
        </header>

        <section>
          <h2 className="mb-3 text-base font-extrabold text-slate-900">一步一步圖解怎麼玩</h2>
          <ol className="space-y-4">
            {guide.steps.map((step, idx) => (
              <li
                key={step.heading}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{step.heading}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.detail}</p>
                  </div>
                </div>
                <div className="flex justify-center rounded-lg border border-slate-200 bg-white p-2 shadow-2xs">
                  <GuideStepDiagram toolId={guide.toolId} stepIndex={idx} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border border-teal-200 bg-teal-50/60 p-5">
          <h2 className="text-sm font-extrabold text-teal-900">{guide.exampleTitle}</h2>
          <ul className="mt-2 space-y-1.5 text-sm font-medium text-teal-950">
            {guide.exampleLines.map((line) => (
              <li key={line}>• {line}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <h2 className="text-xs font-extrabold text-amber-900">給家長的引導小撇步</h2>
          <p className="mt-1 text-sm leading-relaxed text-amber-950">{guide.parentTip}</p>
        </section>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <a
            href="#/"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            回首頁看其他工具
          </a>
          <a
            href={`#/tools/${guide.toolId}`}
            className="rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-teal-800"
          >
            前往「{guide.title}」練習 →
          </a>
        </div>
      </article>
    </main>
  );
};
