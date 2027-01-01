import React from 'react';
import { getToolTutorialById } from '../data/toolTutorials';

interface TutorialModePanelProps {
  toolId: string;
}

export const TutorialModePanel: React.FC<TutorialModePanelProps> = ({ toolId }) => {
  const tutorial = getToolTutorialById(toolId);
  if (!tutorial) {
    return null;
  }

  return (
    <div className="no-print mt-2.5">
      <a
        href={`#/guide/${toolId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-between rounded-xl border border-amber-300 bg-amber-50/85 px-3 py-2 text-xs font-extrabold text-amber-950 transition hover:border-amber-400 hover:bg-amber-100"
      >
        <span>📖 教學模式（一步步圖文解說）</span>
        <span className="shrink-0">另開新頁 ↗</span>
      </a>
    </div>
  );
};
