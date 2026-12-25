import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

interface BarcodeStripProps {
  featureCode: string;
  answerUrl: string;
  compact?: boolean;
}

export const BarcodeStrip: React.FC<BarcodeStripProps> = ({
  featureCode,
  answerUrl,
  compact = false,
}) => {
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!barcodeRef.current) {
      return;
    }
    try {
      JsBarcode(barcodeRef.current, featureCode, {
        format: 'CODE128',
        width: compact ? 1.05 : 1.35,
        height: compact ? 26 : 38,
        displayValue: true,
        fontSize: compact ? 10 : 11,
        fontOptions: 'bold',
        margin: compact ? 2 : 6,
        background: '#ffffff',
        lineColor: '#0f172a',
      });
    } catch {
      /* Ignore transient render failures */
    }
  }, [featureCode, compact]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(answerUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: compact ? 64 : 92,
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
  }, [answerUrl, compact]);

  return (
    <div className="flex shrink-0 items-center justify-end gap-10">
      <div className="flex flex-col items-center">
        <svg ref={barcodeRef} className="max-w-[205px]" aria-label={`條碼 ${featureCode}`} />
      </div>
      <div className="flex flex-col items-center">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`掃描對答案 ${featureCode}`}
            className={compact ? 'h-[54px] w-[54px]' : 'h-[82px] w-[82px]'}
          />
        ) : (
          <div className="h-[54px] w-[54px] rounded border border-slate-200 bg-slate-50" />
        )}
        <span className="text-[8px] font-medium leading-tight text-slate-500">掃碼看答案</span>
      </div>
    </div>
  );
};
