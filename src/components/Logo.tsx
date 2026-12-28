import React from 'react';

interface LogoProps {
  compact?: boolean;
  monochrome?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, monochrome = false }) => {
  const frameFill = monochrome ? '#000000' : '#0f766e';
  const tile1Fill = monochrome ? '#ffffff' : '#ccfbf1';
  const tile2Fill = monochrome ? '#ffffff' : '#99f6e4';
  const tile3Fill = monochrome ? '#ffffff' : '#5eead4';
  const tile4Fill = monochrome ? '#ffffff' : '#f59e0b';
  const symbolStroke = monochrome ? '#000000' : '#0f766e';
  const equalStroke = monochrome ? '#000000' : '#ffffff';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill={frameFill} />
        <rect x="10" y="10" width="20" height="20" rx="5" fill={tile1Fill} />
        <path d="M20 15v10M15 20h10" stroke={symbolStroke} strokeWidth="3.2" strokeLinecap="round" />
        <rect x="34" y="10" width="20" height="20" rx="5" fill={tile2Fill} />
        <path d="M39 20h10" stroke={symbolStroke} strokeWidth="3.2" strokeLinecap="round" />
        <rect x="10" y="34" width="20" height="20" rx="5" fill={tile3Fill} />
        <path d="M16 40l8 8M24 40l-8 8" stroke={symbolStroke} strokeWidth="3.2" strokeLinecap="round" />
        <rect x="34" y="34" width="20" height="20" rx="5" fill={tile4Fill} />
        <path d="M39 41h10M39 47h10" stroke={equalStroke} strokeWidth="3.2" strokeLinecap="round" />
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
