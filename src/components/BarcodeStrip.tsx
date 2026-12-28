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

interface LinearBarcodeProps {
  featureCode: string;
  compact?: boolean;
  barcodeWidthPx?: number;
}

interface AnswerQrCodeProps {
  featureCode: string;
  answerUrl: string;
  qrCodeSizePx?: number;
}

const BASE_BARCODE_WIDTH_PX = 200;
const DEFAULT_STRIP_GAP_PX = 56;
const MIN_STRIP_GAP_PX = 24;
const MAX_COMBINED_BUDGET_PX = 444;

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function computeSafeStripGapPx(barcodeWidthPx: number, qrCodeSizePx: number): number {
  const safeBarcode = clampInt(barcodeWidthPx, MIN_BARCODE_WIDTH_PX, MAX_BARCODE_WIDTH_PX);
  const safeQr = clampInt(qrCodeSizePx, MIN_QR_CODE_SIZE_PX, MAX_QR_CODE_SIZE_PX);
  const remainingGap = MAX_COMBINED_BUDGET_PX - safeBarcode - safeQr;
  return clampInt(remainingGap, MIN_STRIP_GAP_PX, DEFAULT_STRIP_GAP_PX);
}

function resolveBarcodeRenderMetrics(barcodeWidthPx: number, compact: boolean) {
  const scale = barcodeWidthPx / BASE_BARCODE_WIDTH_PX;
  return {
    width: Number(((compact ? 1.1 : 1.3) * scale).toFixed(2)),
    height: Math.max(22, Math.round((compact ? 26 : 34) * scale)),
    fontSize: Math.max(9, Math.round((compact ? 10 : 11) * scale)),
    margin: Math.max(1, Math.round((compact ? 2 : 4) * scale)),
  };
}

export const LinearBarcode: React.FC<LinearBarcodeProps> = ({
  featureCode,
  compact = false,
  barcodeWidthPx = DEFAULT_BARCODE_WIDTH_PX,
}) => {
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const safeBarcodeWidth = clampInt(barcodeWidthPx, MIN_BARCODE_WIDTH_PX, MAX_BARCODE_WIDTH_PX);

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
        lineColor: '#000000',
      });
    } catch {
      /* Ignore transient render failures */
    }
  }, [featureCode, compact, safeBarcodeWidth]);

  return (
    <svg
      ref={barcodeRef}
      style={{ width: `${safeBarcodeWidth}px`, maxWidth: '100%', height: 'auto' }}
      aria-label={`條碼 ${featureCode}`}
    />
  );
};

export const AnswerQrCode: React.FC<AnswerQrCodeProps> = ({
  featureCode,
  answerUrl,
  qrCodeSizePx = DEFAULT_QR_CODE_SIZE_PX,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const safeQrSize = clampInt(qrCodeSizePx, MIN_QR_CODE_SIZE_PX, MAX_QR_CODE_SIZE_PX);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(answerUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: Math.max(128, safeQrSize * 2),
      color: { dark: '#000000', light: '#ffffff' },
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

  if (!qrDataUrl) {
    return (
      <div
        style={{ width: `${safeQrSize}px`, height: `${safeQrSize}px` }}
        className="rounded border border-slate-200 bg-slate-50"
      />
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt={`掃描對答案 ${featureCode}`}
      style={{ width: `${safeQrSize}px`, height: `${safeQrSize}px` }}
    />
  );
};

export const BarcodeStrip: React.FC<BarcodeStripProps> = ({
  featureCode,
  answerUrl,
  compact = false,
  barcodeWidthPx = DEFAULT_BARCODE_WIDTH_PX,
  qrCodeSizePx = DEFAULT_QR_CODE_SIZE_PX,
}) => {
  const stripGapPx = computeSafeStripGapPx(barcodeWidthPx, qrCodeSizePx);

  return (
    <div
      className="flex shrink-0 items-center justify-end"
      style={{ columnGap: `${stripGapPx}px` }}
    >
      <div className="flex flex-col items-center">
        <LinearBarcode
          featureCode={featureCode}
          compact={compact}
          barcodeWidthPx={barcodeWidthPx}
        />
      </div>
      <div className="flex flex-col items-center">
        <AnswerQrCode
          featureCode={featureCode}
          answerUrl={answerUrl}
          qrCodeSizePx={qrCodeSizePx}
        />
      </div>
    </div>
  );
};
