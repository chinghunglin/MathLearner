import React from 'react';

interface LogoProps {
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#0f766e" />
        <rect x="10" y="10" width="20" height="20" rx="5" fill="#ccfbf1" />
        <path d="M20 15v10M15 20h10" stroke="#0f766e" strokeWidth="3.2" strokeLinecap="round" />
        <rect x="34" y="10" width="20" height="20" rx="5" fill="#99f6e4" />
        <path d="M39 20h10" stroke="#0f766e" strokeWidth="3.2" strokeLinecap="round" />
        <rect x="10" y="34" width="20" height="20" rx="5" fill="#5eead4" />
        <path d="M16 40l8 8M24 40l-8 8" stroke="#0f766e" strokeWidth="3.2" strokeLinecap="round" />
        <rect x="34" y="34" width="20" height="20" rx="5" fill="#f59e0b" />
        <path d="M39 41h10M39 47h10" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <div className="text-lg font-extrabold tracking-wide text-slate-900">學數研究</div>
          <div className="text-[11px] font-medium text-teal-700">國小數學練習與批改工具</div>
        </div>
      )}
    </div>
  );
};
