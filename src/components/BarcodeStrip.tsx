import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import {
  DEFAULT_BARCODE_WIDTH_PX,
  DEFAULT_QR_CODE_SIZE_PX,
  MAX_BARCODE_WIDTH_PX,
  MAX_QR_CODE_SIZE_PX,
  MIN_BARCODE_WIDTH_PX,
  MIN_QR_CODE_SIZE_PX,
} from '../core/settings';

interface BarcodeStripProps {
  featureCode: string;
  answerUrl: string;
  compact?: boolean;
  barcodeWidthPx?: number;
  qrCodeSizePx?: number;
}

const BASE_BARCODE_WIDTH_PX = 200;
const DEFAULT_STRIP_GAP_PX = 56;
const MIN_STRIP_GAP_PX = 24;
const MAX_COMBINED_BUDGET_PX = 444;

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function computeSafeStripGapPx(barcodeWidthPx: number, qrCodeSizePx: number): number {
  const remainingGap = MAX_COMBINED_BUDGET_PX - barcodeWidthPx - qrCodeSizePx;
  return clampInt(remainingGap, MIN_STRIP_GAP_PX, DEFAULT_STRIP_GAP_PX);
}

function resolveBarcodeRenderMetrics(barcodeWidthPx: number, compact: boolean) {
  const scale = barcodeWidthPx / BASE_BARCODE_WIDTH_PX;
  return {
    width: Number(((compact ? 1.1 : 1.3) * scale).toFixed(2)),
    height: Math.max(22, Math.round((compact ? 28 : 36) * scale)),
    fontSize: Math.max(9, Math.round((compact ? 10 : 11) * scale)),
    margin: Math.max(2, Math.round((compact ? 3 : 5) * scale)),
  };
}

export const BarcodeStrip: React.FC<BarcodeStripProps> = ({
  featureCode,
  answerUrl,
  compact = false,
  barcodeWidthPx = DEFAULT_BARCODE_WIDTH_PX,
  qrCodeSizePx = DEFAULT_QR_CODE_SIZE_PX,
}) => {
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const safeBarcodeWidth = clampInt(barcodeWidthPx, MIN_BARCODE_WIDTH_PX, MAX_BARCODE_WIDTH_PX);
  const safeQrSize = clampInt(qrCodeSizePx, MIN_QR_CODE_SIZE_PX, MAX_QR_CODE_SIZE_PX);
  const stripGapPx = computeSafeStripGapPx(safeBarcodeWidth, safeQrSize);

  useEffect(() => {
    if (!barcodeRef.current) {
      return;
    }
    const metrics = resolveBarcodeRenderMetrics(safeBarcodeWidth, compact);
    try {
      JsBarcode(barcodeRef.current, featureCode, {
        format: 'CODE128',
        width: metrics.width,
        height: metrics.height,
        displayValue: true,
        fontSize: metrics.fontSize,
        fontOptions: 'bold',
        margin: metrics.margin,
        background: '#ffffff',
        lineColor: '#0f172a',
      });
    } catch {
      /* Ignore transient render failures */
    }
  }, [featureCode, compact, safeBarcodeWidth]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(answerUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: Math.max(128, safeQrSize * 2),
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrDataUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [answerUrl, safeQrSize]);

  return (
    <div
      className="flex shrink-0 items-center justify-end"
      style={{ columnGap: `${stripGapPx}px` }}
    >
      <div className="flex flex-col items-center">
        <svg
          ref={barcodeRef}
          style={{ width: `${safeBarcodeWidth}px`, maxWidth: '100%', height: 'auto' }}
          aria-label={`條碼 ${featureCode}`}
        />
      </div>
      <div className="flex flex-col items-center">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`掃描對答案 ${featureCode}`}
            style={{ width: `${safeQrSize}px`, height: `${safeQrSize}px` }}
          />
        ) : (
          <div
            style={{ width: `${safeQrSize}px`, height: `${safeQrSize}px` }}
            className="rounded border border-slate-200 bg-slate-50"
          />
        )}
        <span className="text-[8px] font-medium leading-tight text-slate-500">掃碼看答案</span>
      </div>
    </div>
  );
};
