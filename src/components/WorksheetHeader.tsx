import React from 'react';
import {
  DEFAULT_BARCODE_QR_GAP_PX,
  DEFAULT_BARCODE_WIDTH_PX,
  DEFAULT_QR_CODE_SIZE_PX,
  MAX_BARCODE_QR_GAP_PX,
  MIN_BARCODE_QR_GAP_PX,
} from '../core/settings';
import { AnswerQrCode, LinearBarcode } from './BarcodeStrip';
import { FitSingleLine } from './FitSingleLine';
import { Logo } from './Logo';

interface WorksheetHeaderProps {
  title: string;
  subtitle: string;
  showAnswer: boolean;
  showHeaderFields: boolean;
  featureCode: string;
  answerUrl: string;
  barcodeWidthPx?: number;
  qrCodeSizePx?: number;
  barcodeQrGapPx?: number;
  scoreText?: string | null;
}

const SITE_BRAND_PREFIX = '學數研究-';
const SITE_URL_LABEL = 'https://chinghunglin.github.io/MathLearner';
const BASE_QR_OUTER_GAP_PX = 16;

function formatWorksheetTitle(rawTitle: string): string {
  const trimmed = rawTitle.trim();
  if (!trimmed) {
    return '學數研究';
  }
  return trimmed.startsWith(SITE_BRAND_PREFIX) ? trimmed : `${SITE_BRAND_PREFIX}${trimmed}`;
}

function clampBarcodeQrGap(gapPx: number): number {
  return Math.max(MIN_BARCODE_QR_GAP_PX, Math.min(MAX_BARCODE_QR_GAP_PX, Math.round(gapPx)));
}

export const WorksheetHeader: React.FC<WorksheetHeaderProps> = ({
  title,
  subtitle,
  showAnswer,
  showHeaderFields,
  featureCode,
  answerUrl,
  barcodeWidthPx = DEFAULT_BARCODE_WIDTH_PX,
  qrCodeSizePx = DEFAULT_QR_CODE_SIZE_PX,
  barcodeQrGapPx = DEFAULT_BARCODE_QR_GAP_PX,
  scoreText = null,
}) => {
  const displayTitle = formatWorksheetTitle(title);
  const safeGapPx = clampBarcodeQrGap(barcodeQrGapPx);
  const outerGapPx = Math.min(BASE_QR_OUTER_GAP_PX, safeGapPx);
  const barcodeRightOffsetPx = Math.max(0, safeGapPx - outerGapPx);

  return (
    <header
      className="mb-3 flex items-stretch justify-between border-b-2 border-black pb-2 text-black"
      style={{ columnGap: `${outerGapPx}px` }}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1 self-start">
            <div className="flex items-center gap-2">
              <Logo compact monochrome />
              <FitSingleLine
                watchKey={`${displayTitle}|${showAnswer ? '1' : '0'}`}
                maxFontPx={18}
                minFontPx={11}
                className="font-extrabold leading-tight text-black"
              >
                <span>{displayTitle}</span>
                {showAnswer && (
                  <span className="ml-1.5 rounded border border-black bg-white px-1.5 py-0.5 text-[0.75em] font-bold text-black">
                    解答卷
                  </span>
                )}
              </FitSingleLine>
            </div>
            <p className="truncate text-[11px] font-medium text-black">{subtitle}</p>
          </div>

          <div
            className="flex shrink-0 flex-col items-center pt-1"
            style={{ marginRight: `${barcodeRightOffsetPx}px` }}
          >
            <span className="mb-0.5 text-center font-mono text-[9px] font-semibold leading-none whitespace-nowrap text-black">
              {SITE_URL_LABEL}
            </span>
            <LinearBarcode
              featureCode={featureCode}
              compact
              barcodeWidthPx={barcodeWidthPx}
            />
          </div>
        </div>

        {showHeaderFields && (
          <div className="flex flex-nowrap items-center gap-x-5 pt-1 text-xs font-semibold leading-7 whitespace-nowrap text-black">
            <span>班級：_______</span>
            <span>姓名：___________</span>
            <span>
              得分：
              {scoreText ? (
                <span className="no-print font-extrabold text-black">{scoreText}</span>
              ) : (
                '______'
              )}
            </span>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center">
        <AnswerQrCode
          featureCode={featureCode}
          answerUrl={answerUrl}
          qrCodeSizePx={qrCodeSizePx}
        />
      </div>
    </header>
  );
};
