import React from 'react';
import { GradeMode, PracticeGradeSummary } from '../core/practiceGrader';

interface PracticeToolbarProps {
  enabled: boolean;
  gradeMode: GradeMode;
  summary: PracticeGradeSummary;
  onToggle: () => void;
  onPartialGrade: () => void;
  onResumePractice: () => void;
  onFullGrade: () => void;
  onClear: () => void;
}

export const PracticeToolbar: React.FC<PracticeToolbarProps> = ({
  enabled,
  gradeMode,
  summary,
  onToggle,
  onPartialGrade,
  onResumePractice,
  onFullGrade,
  onClear,
}) => {
  const unit = summary.unitLabel ?? '題';
  const isPartial = gradeMode === 'partial';

  return (
    <div className="no-print mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-white px-4 py-2.5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onToggle}
          className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
            enabled
              ? 'bg-teal-700 text-white hover:bg-teal-800'
              : 'bg-teal-50 text-teal-800 ring-1 ring-teal-300 hover:bg-teal-100'
          }`}
        >
          {enabled ? '線上練習中（點此關閉）' : '開啟線上練習作答'}
        </button>

        {enabled && (
          <span className="text-xs font-bold text-slate-600">
            已作答 {summary.answered} / {summary.total} {unit}
          </span>
        )}

        {enabled && isPartial && (
          <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-extrabold text-sky-900">
            已填{summary.answered}{unit}，對了{summary.correct}{unit}
          </span>
        )}

        {enabled && gradeMode === 'full' && (
          <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
            答對 {summary.correct} / {summary.total} {unit}・得分 {summary.score} 分
          </span>
        )}
      </div>

      {enabled && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={isPartial ? onResumePractice : onPartialGrade}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-extrabold text-white ${
              isPartial ? 'bg-amber-600 hover:bg-amber-700' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {isPartial ? '繼續作答' : '暫時批改'}
          </button>
          <button
            type="button"
            onClick={onFullGrade}
            className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            最終批改
          </button>
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
          >
            清除重做
          </button>
        </div>
      )}
    </div>
  );
};
