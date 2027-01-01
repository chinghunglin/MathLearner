import React, { useEffect, useState } from 'react';
import {
  DailyMathCombo,
  loadSavedGrade,
  pickDailyMathCombo,
  saveSelectedGrade,
} from '../core/dailyRecommendation';
import { MATH_TOOLS_CATALOG, MathToolItem } from '../data/toolsCatalog';

const HOME_SCROLL_STORAGE_KEY = 'mathlearner_home_scroll_y';

function isHomeHash(hash: string): boolean {
  return hash === '' || hash === '#' || hash === '#/';
}

function saveHomeScrollY(): void {
  if (!isHomeHash(window.location.hash)) {
    return;
  }
  try {
    window.sessionStorage.setItem(HOME_SCROLL_STORAGE_KEY, String(Math.round(window.scrollY)));
  } catch {
    /* Ignore storage errors in restricted environments */
  }
}

const CATEGORIES: MathToolItem['category'][] = [
  '基礎計算',
  '珠心算',
  '進階運算',
  '量感與生活',
  '幾何與統計',
  '各國特色教具',
];

const GRADE_OPTIONS = [
  { value: 1, label: '一年級' },
  { value: 2, label: '二年級' },
  { value: 3, label: '三年級' },
  { value: 4, label: '四年級' },
  { value: 5, label: '五年級' },
  { value: 6, label: '六年級' },
];

export const HomePage: React.FC = () => {
  const [grade, setGrade] = useState<number>(() => loadSavedGrade());
  const [combo, setCombo] = useState<DailyMathCombo>(() => pickDailyMathCombo(loadSavedGrade()));

  useEffect(() => {
    const onScroll = () => saveHomeScrollY();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleGradeChange = (nextGrade: number) => {
    setGrade(nextGrade);
    saveSelectedGrade(nextGrade);
    setCombo(pickDailyMathCombo(nextGrade));
  };

  const handleReroll = () => {
    setCombo((prev) =>
      pickDailyMathCombo(grade, {
        standardId: prev.standardTool.id,
        internationalId: prev.internationalTool.id,
      }),
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <section className="mb-6 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-700 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="max-w-3xl space-y-3">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
            免登入・免安裝 App・支援離線掃碼對答案
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            學數研究｜國小數學學習工具
          </h1>
          <p className="text-sm leading-relaxed text-teal-50 sm:text-base">
            專為國小學生與家長設計的 A4 學習單與線上練習工具。
            <br />
            每張考卷附帶專屬 QR Code，安裝後可隨時用手機掃描就能離線產生對應答案卷，輕鬆批改不費力。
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

      <section className="mb-8 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-teal-50 p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-slate-900">
              今日數學遊戲菜單
            </span>
            <span className="text-xs font-semibold text-slate-500">
              點擊任一項目即可另開新分頁開始訓練
            </span>
          </div>
          <button
            type="button"
            onClick={handleReroll}
            className="cursor-pointer rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-slate-700"
          >
            換一組隨機推薦
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-base font-extrabold text-slate-800 sm:text-lg">
          <span>我</span>
          <select
            aria-label="選擇年級"
            value={grade}
            onChange={(e) => handleGradeChange(Number(e.target.value))}
            className="cursor-pointer rounded-xl border-2 border-teal-600 bg-white px-3 py-1.5 text-base font-extrabold text-teal-800 shadow-xs focus:outline-none"
          >
            {GRADE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span>，今天想來點</span>

          <a
            href={combo.standardTool.route}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-teal-600 bg-teal-700 px-4 py-1.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-teal-800 sm:text-base"
          >
            <span>{combo.standardTool.title}</span>
            <span className="text-xs opacity-85">↗</span>
          </a>

          <span className="text-xl font-black text-amber-600">+</span>

          <a
            href={combo.internationalTool.route}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-500 bg-amber-400 px-4 py-1.5 text-sm font-extrabold text-slate-900 shadow-xs transition hover:bg-amber-300 sm:text-base"
          >
            <span>{combo.internationalTool.title}</span>
            {combo.internationalTool.countryRef && (
              <span className="rounded bg-white/75 px-1.5 py-0.5 text-[11px] font-bold text-amber-950">
                {combo.internationalTool.countryRef}
              </span>
            )}
            <span className="text-xs opacity-80">↗</span>
          </a>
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
                      {tool.ready && tool.route ? (
                        <a
                          href={tool.route}
                          onClick={saveHomeScrollY}
                          className="mt-1 block w-full rounded-xl bg-teal-700 px-4 py-2.5 text-center text-base font-extrabold text-white transition hover:bg-teal-800"
                        >
                          {tool.title}
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="mt-1 w-full cursor-not-allowed rounded-xl bg-slate-200 px-4 py-2.5 text-center text-base font-bold text-slate-500"
                        >
                          {tool.title}
                        </button>
                      )}
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{tool.subtitle}</p>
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
