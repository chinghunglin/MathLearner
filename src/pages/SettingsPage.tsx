import React, { useEffect, useState } from 'react';
import {
  digitSpacingPctToEm,
  getDefaultSiteSettings,
  isValidBarcodeQrGapPx,
  isValidBarcodeWidthPx,
  isValidColGapPx,
  isValidDigitSpacingPct,
  isValidPrintMarginMm,
  isValidQrCodeSizePx,
  MAX_BARCODE_QR_GAP_PX,
  MAX_BARCODE_WIDTH_PX,
  MAX_COL_GAP_PX,
  MAX_DIGIT_SPACING_PCT,
  MAX_PRINT_MARGIN_MM,
  MAX_QR_CODE_SIZE_PX,
  MAX_WORKSHEET_FONT_PX,
  MIN_BARCODE_QR_GAP_PX,
  MIN_BARCODE_WIDTH_PX,
  MIN_COL_GAP_PX,
  MIN_DIGIT_SPACING_PCT,
  MIN_PRINT_MARGIN_MM,
  MIN_QR_CODE_SIZE_PX,
  MIN_WORKSHEET_FONT_PX,
  SiteSettings,
  validateWorksheetFontScale,
} from '../core/settings';
import { VerticalProblem, WorksheetFontScaleMap, WorksheetFontSize } from '../core/types';
import { VerticalProblemCard } from '../components/VerticalProblemCard';
import { WorksheetHeader } from '../components/WorksheetHeader';

interface SettingsPageProps {
  settings: SiteSettings;
  onUpdate: (next: SiteSettings) => void;
}

const UI_FONT_OPTIONS: { value: WorksheetFontSize; label: string; desc: string }[] = [
  { value: 'sm', label: '小（原本大小）', desc: '精巧緊湊（12～14px），一屏顯示最多選項' },
  { value: 'md', label: '中', desc: '適中清晰（15px），閱讀輕鬆不費力' },
  { value: 'lg', label: '大', desc: '放大介面（17px），家長與長輩操作更清楚' },
  { value: 'xl', label: '特大', desc: '最大字體（19px），高辨識度好點擊' },
];

const WORKSHEET_LEVELS: { key: WorksheetFontSize; label: string }[] = [
  { key: 'sm', label: '小' },
  { key: 'md', label: '中' },
  { key: 'lg', label: '大' },
  { key: 'xl', label: '特大' },
];

const SAMPLE_PROBLEM: VerticalProblem = {
  index: 1,
  a: 348,
  b: 175,
  operator: '+',
  answer: 523,
  columnMarks: [1, 1, 0],
};

const SAMPLE_PROBLEM_2: VerticalProblem = {
  index: 2,
  a: 512,
  b: 289,
  operator: '-',
  answer: 223,
  columnMarks: [-1, -1, 0],
};

function toDraftStrings(scale: WorksheetFontScaleMap): Record<WorksheetFontSize, string> {
  return {
    sm: String(scale.sm),
    md: String(scale.md),
    lg: String(scale.lg),
    xl: String(scale.xl),
  };
}

function parseDraftScale(draft: Record<WorksheetFontSize, string>): WorksheetFontScaleMap {
  return {
    sm: Number(draft.sm),
    md: Number(draft.md),
    lg: Number(draft.lg),
    xl: Number(draft.xl),
  };
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onUpdate }) => {
  const [scaleDraft, setScaleDraft] = useState<Record<WorksheetFontSize, string>>(() =>
    toDraftStrings(settings.worksheetFontScale),
  );
  const [previewLevel, setPreviewLevel] = useState<WorksheetFontSize>('md');
  const [scaleSavedMsg, setScaleSavedMsg] = useState<string>('');

  useEffect(() => {
    setScaleDraft(toDraftStrings(settings.worksheetFontScale));
  }, [settings.worksheetFontScale]);

  const parsedDraft = parseDraftScale(scaleDraft);
  const validation = validateWorksheetFontScale(parsedDraft);

  const handleDraftChange = (key: WorksheetFontSize, rawValue: string) => {
    const digitsOnly = rawValue.replace(/[^\d]/g, '').slice(0, 3);
    const nextDraft = { ...scaleDraft, [key]: digitsOnly };
    setScaleDraft(nextDraft);
    setScaleSavedMsg('');

    const nextParsed = parseDraftScale(nextDraft);
    if (validateWorksheetFontScale(nextParsed).valid) {
      onUpdate({ ...settings, worksheetFontScale: nextParsed });
      setScaleSavedMsg('已自動儲存');
    }
  };

  const handleColGapChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (isValidColGapPx(parsed)) {
      onUpdate({ ...settings, worksheetColGapPx: parsed });
    }
  };

  const handleDigitSpacingPctChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (isValidDigitSpacingPct(parsed)) {
      onUpdate({ ...settings, digitSpacingPct: parsed });
    }
  };

  const handleDigitSpacingEmChange = (rawValue: string) => {
    const parsedEm = Number.parseFloat(rawValue);
    if (!Number.isFinite(parsedEm)) {
      return;
    }
    const pct = Math.round(parsedEm * 100);
    if (isValidDigitSpacingPct(pct)) {
      onUpdate({ ...settings, digitSpacingPct: pct });
    }
  };

  const handlePrintMarginMmChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (isValidPrintMarginMm(parsed)) {
      onUpdate({ ...settings, printMarginMm: parsed });
    }
  };

  const handlePrintMarginCmChange = (rawValue: string) => {
    const parsedCm = Number.parseFloat(rawValue);
    if (!Number.isFinite(parsedCm)) {
      return;
    }
    const mm = Math.round(parsedCm * 10);
    if (isValidPrintMarginMm(mm)) {
      onUpdate({ ...settings, printMarginMm: mm });
    }
  };

  const handleBarcodeWidthChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (isValidBarcodeWidthPx(parsed)) {
      onUpdate({ ...settings, barcodeWidthPx: parsed });
    }
  };

  const handleQrCodeSizeChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (isValidQrCodeSizePx(parsed)) {
      onUpdate({ ...settings, qrCodeSizePx: parsed });
    }
  };

  const handleBarcodeQrGapChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (isValidBarcodeQrGapPx(parsed)) {
      onUpdate({ ...settings, barcodeQrGapPx: parsed });
    }
  };

  const handleReset = () => {
    const nextSettings = getDefaultSiteSettings();
    onUpdate(nextSettings);
    setScaleDraft(toDraftStrings(nextSettings.worksheetFontScale));
    setScaleSavedMsg('已恢復預設值');
  };

  const previewPx = validation.valid
    ? parsedDraft[previewLevel]
    : settings.worksheetFontScale[previewLevel];

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">網站設定</h1>
          <p className="mt-1 text-sm text-slate-500">
            此處設定會儲存在本機瀏覽器，並自動套用到所有數學工具。
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
        >
          恢復預設值
        </button>
      </div>

      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">數學工具設定介面字體大小</h2>
          <p className="mt-1 text-xs text-slate-500">
            調整所有數學工具左側設定面板的文字、按鈕與選單大小（不影響 A4 紙本考卷的題目字體）。
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {UI_FONT_OPTIONS.map((opt) => {
              const selected = settings.uiFontSize === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate({ ...settings, uiFontSize: opt.value })}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-600/20'
                      : 'border-slate-200 bg-white hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900">{opt.label}</span>
                    {selected && (
                      <span className="rounded-full bg-teal-700 px-2 py-0.5 text-[10px] font-bold text-white">
                        使用中
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{opt.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="mb-2 text-xs font-bold text-slate-500">設定面板即時預覽</div>
            <div
              className="tool-settings-panel max-w-md space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              data-ui-font={settings.uiFontSize}
            >
              <h2 className="text-lg font-extrabold text-slate-900">直式加減設定（預覽）</h2>
              <div className="grid grid-cols-3 gap-1.5">
                <button type="button" className="rounded-lg bg-teal-700 py-1.5 text-xs font-bold text-white">
                  純加法
                </button>
                <button type="button" className="rounded-lg bg-slate-100 py-1.5 text-xs font-bold text-slate-600">
                  純減法
                </button>
                <button type="button" className="rounded-lg bg-slate-100 py-1.5 text-xs font-bold text-slate-600">
                  加減混合
                </button>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked readOnly className="h-4 w-4 accent-teal-700" />
                顯示位值對齊方格線
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">題目卷字體各級別號數（px）</h2>
              <p className="mt-1 text-xs text-slate-500">
                自訂「小 / 中 / 大 / 特大」對應的像素大小。限制為 {MIN_WORKSHEET_FONT_PX}～{MAX_WORKSHEET_FONT_PX} 的整數，且必須嚴格遞增（小 &lt; 中 &lt; 大 &lt; 特大）。
              </p>
            </div>
            {scaleSavedMsg && validation.valid && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                {scaleSavedMsg}
              </span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {WORKSHEET_LEVELS.map((level) => (
              <div
                key={level.key}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <label className="mb-1.5 block text-xs font-extrabold text-slate-700">
                  {level.label}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={MIN_WORKSHEET_FONT_PX}
                    max={MAX_WORKSHEET_FONT_PX}
                    step={1}
                    inputMode="numeric"
                    value={scaleDraft[level.key]}
                    onChange={(e) => handleDraftChange(level.key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                  <span className="text-xs font-bold text-slate-500">px</span>
                </div>
              </div>
            ))}
          </div>

          {!validation.valid && validation.error && (
            <div className="mt-3 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700">
              {validation.error}（尚未儲存，修正後會自動套用）
            </div>
          )}

          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500">
                題目字體即時預覽（目前：{previewPx}px）
              </span>
              <div className="inline-flex gap-1">
                {WORKSHEET_LEVELS.map((level) => (
                  <button
                    key={level.key}
                    type="button"
                    onClick={() => setPreviewLevel(level.key)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold ${
                      previewLevel === level.key
                        ? 'bg-teal-700 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="flex justify-center overflow-x-auto rounded-lg bg-white p-4"
              style={{ columnGap: `${settings.worksheetColGapPx}px` }}
            >
              <VerticalProblemCard
                problem={SAMPLE_PROBLEM}
                displayMode="vertical"
                showGrid
                showAnswer
                fontSizePx={previewPx}
                digitSpacingPct={settings.digitSpacingPct}
                fixedDigitCols={3}
              />
              <VerticalProblemCard
                problem={SAMPLE_PROBLEM_2}
                displayMode="vertical"
                showGrid
                showAnswer
                fontSizePx={previewPx}
                digitSpacingPct={settings.digitSpacingPct}
                fixedDigitCols={3}
              />
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">每題左右間距（Gap）</h3>
                <p className="text-xs text-slate-500">
                  調整題目卷同一橫排相鄰兩題之間的左右距離（{MIN_COL_GAP_PX}～{MAX_COL_GAP_PX}px），系統會自動計算安全欄數避免超出 A4 寬度。
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={MIN_COL_GAP_PX}
                  max={MAX_COL_GAP_PX}
                  step={1}
                  value={settings.worksheetColGapPx}
                  onChange={(e) => handleColGapChange(e.target.value)}
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                />
                <span className="text-xs font-bold text-slate-500">px</span>
              </div>
            </div>
            <input
              type="range"
              min={MIN_COL_GAP_PX}
              max={MAX_COL_GAP_PX}
              step={1}
              value={settings.worksheetColGapPx}
              onChange={(e) => handleColGapChange(e.target.value)}
              className="mt-3 w-full cursor-pointer accent-teal-700"
            />
          </div>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">數字間左右距離（em）</h3>
                <p className="text-xs text-slate-500">
                  調整同一數字各個位數之間的左右距離（{(MIN_DIGIT_SPACING_PCT / 100).toFixed(2)}～{(MAX_DIGIT_SPACING_PCT / 100).toFixed(2)} em，預設 0.12 em），套用至全部題目卷。
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={MIN_DIGIT_SPACING_PCT / 100}
                  max={MAX_DIGIT_SPACING_PCT / 100}
                  step={0.01}
                  value={digitSpacingPctToEm(settings.digitSpacingPct).toFixed(2)}
                  onChange={(e) => handleDigitSpacingEmChange(e.target.value)}
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                />
                <span className="text-xs font-bold text-slate-500">em</span>
              </div>
            </div>
            <input
              type="range"
              min={MIN_DIGIT_SPACING_PCT}
              max={MAX_DIGIT_SPACING_PCT}
              step={1}
              value={settings.digitSpacingPct}
              onChange={(e) => handleDigitSpacingPctChange(e.target.value)}
              className="mt-3 w-full cursor-pointer accent-teal-700"
            />
            <div
              className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-center font-mono text-base font-bold text-black"
              style={{ letterSpacing: `${digitSpacingPctToEm(settings.digitSpacingPct)}em` }}
            >
              348 × 7 = 2436　｜　1,245 + 678 = 1,923
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">A4 列印邊界保留（cm）</h3>
                <p className="text-xs text-slate-500">
                  設定 A4 上下左右列印邊界（{(MIN_PRINT_MARGIN_MM / 10).toFixed(1)}～{(MAX_PRINT_MARGIN_MM / 10).toFixed(1)} cm，預設 1.0 cm），系統會自動重算每頁欄數與列數避免超出紙張。
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={MIN_PRINT_MARGIN_MM / 10}
                  max={MAX_PRINT_MARGIN_MM / 10}
                  step={0.1}
                  value={(settings.printMarginMm / 10).toFixed(1)}
                  onChange={(e) => handlePrintMarginCmChange(e.target.value)}
                  className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                />
                <span className="text-xs font-bold text-slate-500">cm</span>
              </div>
            </div>
            <input
              type="range"
              min={MIN_PRINT_MARGIN_MM}
              max={MAX_PRINT_MARGIN_MM}
              step={1}
              value={settings.printMarginMm}
              onChange={(e) => handlePrintMarginMmChange(e.target.value)}
              className="mt-3 w-full cursor-pointer accent-teal-700"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">開啟學習工具時顯示答案卷</h2>
          <p className="mt-1 text-xs text-slate-500">
            預設為「否」，避免孩子開啟工具線上練習時直接看到下方解答；需要時仍可在工具頁面隨時手動切換顯示。
          </p>
          <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm font-bold text-slate-800">
            <input
              type="checkbox"
              checked={settings.defaultShowAnswerSheet}
              onChange={(e) =>
                onUpdate({ ...settings, defaultShowAnswerSheet: e.target.checked })
              }
              className="h-4 w-4 accent-teal-700"
            />
            開啟學習工具時預設一起顯示答案卷
          </label>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">考卷條碼與 QR Code 大小</h2>
          <p className="mt-1 text-xs text-slate-500">
            調整 A4 練習卷頁首的一維條碼（Code 128）寬度與 QR Code 邊長，系統會自動維持安全間距避免與標題重疊。
          </p>

          <div className="mt-5 space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">一維條碼寬度</h3>
                  <p className="text-xs text-slate-500">
                    調整範圍 {MIN_BARCODE_WIDTH_PX}～{MAX_BARCODE_WIDTH_PX}px（條碼高度與文字會等比例縮放）。
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={MIN_BARCODE_WIDTH_PX}
                    max={MAX_BARCODE_WIDTH_PX}
                    step={2}
                    value={settings.barcodeWidthPx}
                    onChange={(e) => handleBarcodeWidthChange(e.target.value)}
                    className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                  />
                  <span className="text-xs font-bold text-slate-500">px</span>
                </div>
              </div>
              <input
                type="range"
                min={MIN_BARCODE_WIDTH_PX}
                max={MAX_BARCODE_WIDTH_PX}
                step={2}
                value={settings.barcodeWidthPx}
                onChange={(e) => handleBarcodeWidthChange(e.target.value)}
                className="mt-3 w-full cursor-pointer accent-teal-700"
              />
            </div>

            <div className="border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">QR Code 大小</h3>
                  <p className="text-xs text-slate-500">
                    調整範圍 {MIN_QR_CODE_SIZE_PX}～{MAX_QR_CODE_SIZE_PX}px（正方形邊長）。
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={MIN_QR_CODE_SIZE_PX}
                    max={MAX_QR_CODE_SIZE_PX}
                    step={2}
                    value={settings.qrCodeSizePx}
                    onChange={(e) => handleQrCodeSizeChange(e.target.value)}
                    className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                  />
                  <span className="text-xs font-bold text-slate-500">px</span>
                </div>
              </div>
              <input
                type="range"
                min={MIN_QR_CODE_SIZE_PX}
                max={MAX_QR_CODE_SIZE_PX}
                step={2}
                value={settings.qrCodeSizePx}
                onChange={(e) => handleQrCodeSizeChange(e.target.value)}
                className="mt-3 w-full cursor-pointer accent-teal-700"
              />
            </div>

            <div className="border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    一維條碼與 QR Code 間距
                  </h3>
                  <p className="text-xs text-slate-500">
                    調整一維條碼與右側 QR Code 之間的水平距離（{MIN_BARCODE_QR_GAP_PX}～{MAX_BARCODE_QR_GAP_PX}px，預設 30px）。
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={MIN_BARCODE_QR_GAP_PX}
                    max={MAX_BARCODE_QR_GAP_PX}
                    step={1}
                    value={settings.barcodeQrGapPx}
                    onChange={(e) => handleBarcodeQrGapChange(e.target.value)}
                    className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                  />
                  <span className="text-xs font-bold text-slate-500">px</span>
                </div>
              </div>
              <input
                type="range"
                min={MIN_BARCODE_QR_GAP_PX}
                max={MAX_BARCODE_QR_GAP_PX}
                step={1}
                value={settings.barcodeQrGapPx}
                onChange={(e) => handleBarcodeQrGapChange(e.target.value)}
                className="mt-3 w-full cursor-pointer accent-teal-700"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="mb-3 text-xs font-bold text-slate-500">
              考卷頁首條碼與 QR Code 即時預覽
            </div>
            <div className="overflow-x-auto rounded-lg bg-white p-4">
              <div className="min-w-[660px]">
                <WorksheetHeader
                  title="國小數學直式加減練習卷"
                  subtitle="直式加減混合・3位數・本頁 20 題"
                  showAnswer={false}
                  showHeaderFields
                  featureCode="V1-VA-M33CV-20-1A2B3C4D"
                  answerUrl={`${settings.qrBaseUrl}#/ans?c=V1-VA-M33CV-20-1A2B3C4D`}
                  barcodeWidthPx={settings.barcodeWidthPx}
                  qrCodeSizePx={settings.qrCodeSizePx}
                  barcodeQrGapPx={settings.barcodeQrGapPx}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">預設 QR Code 基底網址</h2>
          <p className="mt-1 text-xs text-slate-500">
            所有工具產生考卷 QR Code 時使用的網址前綴（部署到 Cloudflare Pages 或 GitHub Pages 後填入正式網址即可）。
          </p>
          <input
            type="text"
            value={settings.qrBaseUrl}
            onChange={(e) => onUpdate({ ...settings, qrBaseUrl: e.target.value })}
            className="mt-3 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-700 focus:border-teal-600 focus:outline-none"
            placeholder="https://your-site.pages.dev"
          />
        </section>
      </div>
    </main>
  );
};
