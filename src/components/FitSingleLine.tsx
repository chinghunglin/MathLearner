import React, { useLayoutEffect, useRef, useState } from 'react';

interface FitSingleLineProps {
  children: React.ReactNode;
  watchKey: string;
  maxFontPx?: number;
  minFontPx?: number;
  className?: string;
}

/* Automatically shrinks font size so long worksheet titles stay on one line */
export const FitSingleLine: React.FC<FitSingleLineProps> = ({
  children,
  watchKey,
  maxFontPx = 18,
  minFontPx = 11,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fontPx, setFontPx] = useState<number>(maxFontPx);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const fit = () => {
      let current = maxFontPx;
      el.style.fontSize = `${current}px`;
      while (el.scrollWidth > el.clientWidth && current > minFontPx) {
        current = Math.max(minFontPx, Number((current - 0.5).toFixed(1)));
        el.style.fontSize = `${current}px`;
      }
      setFontPx(current);
    };

    fit();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [watchKey, maxFontPx, minFontPx]);

  return (
    <div
      ref={containerRef}
      style={{ fontSize: `${fontPx}px` }}
      className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap ${className}`}
    >
      {children}
    </div>
  );
};
