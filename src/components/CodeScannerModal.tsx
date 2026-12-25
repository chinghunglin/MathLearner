import React, { useEffect, useId, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { extractFeatureCode } from '../core/codec';

interface CodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (featureCode: string) => void;
}

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.CODE_128,
];

export const CodeScannerModal: React.FC<CodeScannerModalProps> = ({
  open,
  onClose,
  onDetected,
}) => {
  const scannerId = useId().replace(/:/g, '');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [lastRaw, setLastRaw] = useState<string>('');

  useEffect(() => {
    if (!open) {
      return;
    }
    setErrorMsg('');
    setLastRaw('');

    const html5QrCode = new Html5Qrcode(scannerId, {
      formatsToSupport: SUPPORTED_FORMATS,
      verbose: false,
    });
    let stopped = false;

    const stopScanner = async () => {
      if (stopped) {
        return;
      }
      stopped = true;
      try {
        if (html5QrCode.isScanning) {
          await html5QrCode.stop();
        }
        html5QrCode.clear();
      } catch {
        /* Ignore cleanup errors */
      }
    };

    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 180 } },
        (decodedText) => {
          setLastRaw(decodedText);
          const featureCode = extractFeatureCode(decodedText);
          if (featureCode) {
            void stopScanner().then(() => {
              onDetected(featureCode);
              onClose();
            });
          }
        },
        () => {
          /* Ignore per-frame decode misses */
        },
      )
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : '無法開啟相機，請確認瀏覽器相機權限或改用 HTTPS。';
        setErrorMsg(message);
      });

    return () => {
      void stopScanner();
    };
  }, [open, scannerId, onDetected, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">掃描考卷 QR Code 或一維條碼</h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100"
          >
            關閉
          </button>
        </div>

        <div
          id={scannerId}
          className="min-h-[260px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950"
        />

        {errorMsg && (
          <div className="mt-3 rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <p className="mt-3 text-xs text-slate-500">
          支援離線辨識考卷上方 QR Code 與 Code 128 一維條碼。對準條碼後會自動載入答案卷。
        </p>
        {lastRaw && !extractFeatureCode(lastRaw) && (
          <p className="mt-1 truncate text-xs text-amber-700">偵測到非考卷代碼：{lastRaw}</p>
        )}
      </div>
    </div>
  );
};
