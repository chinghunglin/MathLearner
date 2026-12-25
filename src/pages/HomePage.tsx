import React from 'react';
import { MATH_TOOLS_CATALOG, MathToolItem } from '../data/toolsCatalog';

const CATEGORIES: MathToolItem['category'][] = [
  '基礎計算',
  '進階運算',
  '量感與生活',
  '幾何與統計',
  '各國特色教具',
];

export const HomePage: React.FC = () => {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <section className="mb-8 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-700 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="max-w-3xl space-y-3">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
            免登入・免安裝 App・支援離線掃碼對答案
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            學數研究｜國小數學練習題產生器
          </h1>
          <p className="text-sm leading-relaxed text-teal-50 sm:text-base">
            專為國小學生與家長設計的 A4 學習單工具。每張考卷自動附帶專屬特徵碼、Code 128 條碼與 QR Code，
            列印後隨時用手機掃描就能離線產生對應解答卷，輕鬆批改不費力。
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#/tools/vertical-add-sub"
              className="inline-block rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-900 shadow-sm transition hover:bg-amber-300"
            >
              開始出題：直式加減
            </a>
            <a
              href="#/ans"
              className="inline-block rounded-xl bg-white/15 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25"
            >
              手機掃碼對答案
            </a>
          </div>
        </div>
      </section>

      <div className="space-y-8">
        {CATEGORIES.map((category) => {
          const items = MATH_TOOLS_CATALOG.filter((tool) => tool.category === category);
          return (
            <section key={category}>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-800">{category}</h2>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                  {items.length}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((tool) => (
                  <div
                    key={tool.id}
                    className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                      tool.ready
                        ? 'border-teal-200 bg-white shadow-sm hover:border-teal-400 hover:shadow-md'
                        : 'border-slate-200 bg-slate-100/70 opacity-75'
                    }`}
                  >
                    <div>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                            {tool.gradeRange}
                          </span>
                          {tool.countryRef && (
                            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                              參考：{tool.countryRef}
                            </span>
                          )}
                        </div>
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                            tool.ready
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {tool.ready ? '已上線' : '建置中'}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">{tool.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{tool.subtitle}</p>
                    </div>

                    <div className="mt-4">
                      {tool.ready && tool.route ? (
                        <a
                          href={tool.route}
                          className="block w-full rounded-xl bg-teal-700 px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-teal-800"
                        >
                          開啟工具
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full cursor-not-allowed rounded-xl bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500"
                        >
                          即將推出
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
};
