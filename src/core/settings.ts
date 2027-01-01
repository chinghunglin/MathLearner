import { WorksheetFontScaleMap, WorksheetFontSize } from './types';

export interface SiteSettings {
  uiFontSize: WorksheetFontSize;
  worksheetFontScale: WorksheetFontScaleMap;
  worksheetColGapPx: number;
  digitSpacingPct: number;
  printMarginMm: number;
  barcodeWidthPx: number;
  qrCodeSizePx: number;
  barcodeQrGapPx: number;
  defaultShowAnswerSheet: boolean;
  qrBaseUrl: string;
}

export interface FontScaleValidationResult {
  valid: boolean;
  error?: string;
}

export const MIN_WORKSHEET_FONT_PX = 8;
export const MAX_WORKSHEET_FONT_PX = 100;
export const MIN_COL_GAP_PX = 0;
export const MAX_COL_GAP_PX = 60;
export const DEFAULT_COL_GAP_PX = 6;
export const MIN_DIGIT_SPACING_PCT = 0;
export const MAX_DIGIT_SPACING_PCT = 35;
export const DEFAULT_DIGIT_SPACING_PCT = 12;
export const MIN_PRINT_MARGIN_MM = 5;
export const MAX_PRINT_MARGIN_MM = 25;
export const DEFAULT_PRINT_MARGIN_MM = 10;
export const MIN_BARCODE_WIDTH_PX = 140;
export const MAX_BARCODE_WIDTH_PX = 300;
export const DEFAULT_BARCODE_WIDTH_PX = 240;
export const MIN_QR_CODE_SIZE_PX = 48;
export const MAX_QR_CODE_SIZE_PX = 120;
export const DEFAULT_QR_CODE_SIZE_PX = 76;
export const MIN_BARCODE_QR_GAP_PX = 8;
export const MAX_BARCODE_QR_GAP_PX = 80;
export const DEFAULT_BARCODE_QR_GAP_PX = 30;

export const DEFAULT_WORKSHEET_FONT_SCALE: WorksheetFontScaleMap = {
  sm: 18,
  md: 24,
  lg: 30,
  xl: 36,
};

const STORAGE_KEY = 'math-learner-site-settings-v3';

export function getDefaultQrBaseUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://math-learner.local';
  }
  const { origin, pathname } = window.location;
  return `${origin}${pathname.replace(/\/index\.html$/, '')}`;
}

export function getDefaultSiteSettings(): SiteSettings {
  return {
    uiFontSize: 'sm',
    worksheetFontScale: { ...DEFAULT_WORKSHEET_FONT_SCALE },
    worksheetColGapPx: DEFAULT_COL_GAP_PX,
    digitSpacingPct: DEFAULT_DIGIT_SPACING_PCT,
    printMarginMm: DEFAULT_PRINT_MARGIN_MM,
    barcodeWidthPx: DEFAULT_BARCODE_WIDTH_PX,
    qrCodeSizePx: DEFAULT_QR_CODE_SIZE_PX,
    barcodeQrGapPx: DEFAULT_BARCODE_QR_GAP_PX,
    defaultShowAnswerSheet: false,
    qrBaseUrl: getDefaultQrBaseUrl(),
  };
}

export function isValidColGapPx(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_COL_GAP_PX && value <= MAX_COL_GAP_PX;
}

export function isValidDigitSpacingPct(value: number): boolean {
  return (
    Number.isInteger(value) && value >= MIN_DIGIT_SPACING_PCT && value <= MAX_DIGIT_SPACING_PCT
  );
}

export function digitSpacingPctToEm(pct: number): number {
  const safe = Math.max(MIN_DIGIT_SPACING_PCT, Math.min(MAX_DIGIT_SPACING_PCT, Math.round(pct)));
  return safe / 100;
}

export function isValidPrintMarginMm(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_PRINT_MARGIN_MM && value <= MAX_PRINT_MARGIN_MM;
}

export function isValidBarcodeWidthPx(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_BARCODE_WIDTH_PX && value <= MAX_BARCODE_WIDTH_PX;
}

export function isValidQrCodeSizePx(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_QR_CODE_SIZE_PX && value <= MAX_QR_CODE_SIZE_PX;
}

export function isValidBarcodeQrGapPx(value: number): boolean {
  return (
    Number.isInteger(value) && value >= MIN_BARCODE_QR_GAP_PX && value <= MAX_BARCODE_QR_GAP_PX
  );
}

function isValidFontSizeKey(value: unknown): value is WorksheetFontSize {
  return value === 'sm' || value === 'md' || value === 'lg' || value === 'xl';
}

function isFontPxInRange(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= MIN_WORKSHEET_FONT_PX &&
    value <= MAX_WORKSHEET_FONT_PX
  );
}

export function validateWorksheetFontScale(
  scale: WorksheetFontScaleMap,
): FontScaleValidationResult {
  const ordered: { label: string; value: number }[] = [
    { label: '小', value: scale.sm },
    { label: '中', value: scale.md },
    { label: '大', value: scale.lg },
    { label: '特大', value: scale.xl },
  ];

  for (const item of ordered) {
    if (!isFontPxInRange(item.value)) {
      return {
        valid: false,
        error: `「${item.label}」必須為 ${MIN_WORKSHEET_FONT_PX}～${MAX_WORKSHEET_FONT_PX} 的整數`,
      };
    }
  }

  for (let i = 1; i < ordered.length; i += 1) {
    if (ordered[i].value <= ordered[i - 1].value) {
      return {
        valid: false,
        error: `「${ordered[i].label}」(${ordered[i].value}px) 必須大於「${ordered[i - 1].label}」(${ordered[i - 1].value}px)`,
      };
    }
  }

  return { valid: true };
}

function parseSavedFontScale(raw: unknown): WorksheetFontScaleMap {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_WORKSHEET_FONT_SCALE };
  }
  const obj = raw as Partial<WorksheetFontScaleMap>;
  const candidate: WorksheetFontScaleMap = {
    sm: Number(obj.sm),
    md: Number(obj.md),
    lg: Number(obj.lg),
    xl: Number(obj.xl),
  };
  return validateWorksheetFontScale(candidate).valid
    ? candidate
    : { ...DEFAULT_WORKSHEET_FONT_SCALE };
}

export function loadSiteSettings(): SiteSettings {
  const defaults = getDefaultSiteSettings();
  if (typeof window === 'undefined') {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      uiFontSize: isValidFontSizeKey(parsed.uiFontSize) ? parsed.uiFontSize : defaults.uiFontSize,
      worksheetFontScale: parseSavedFontScale(parsed.worksheetFontScale),
      worksheetColGapPx:
        typeof parsed.worksheetColGapPx === 'number' && isValidColGapPx(parsed.worksheetColGapPx)
          ? parsed.worksheetColGapPx
          : defaults.worksheetColGapPx,
      digitSpacingPct:
        typeof parsed.digitSpacingPct === 'number' && isValidDigitSpacingPct(parsed.digitSpacingPct)
          ? parsed.digitSpacingPct
          : defaults.digitSpacingPct,
      printMarginMm:
        typeof parsed.printMarginMm === 'number' && isValidPrintMarginMm(parsed.printMarginMm)
          ? parsed.printMarginMm
          : defaults.printMarginMm,
      barcodeWidthPx:
        typeof parsed.barcodeWidthPx === 'number' && isValidBarcodeWidthPx(parsed.barcodeWidthPx)
          ? parsed.barcodeWidthPx
          : defaults.barcodeWidthPx,
      qrCodeSizePx:
        typeof parsed.qrCodeSizePx === 'number' && isValidQrCodeSizePx(parsed.qrCodeSizePx)
          ? parsed.qrCodeSizePx
          : defaults.qrCodeSizePx,
      barcodeQrGapPx:
        typeof parsed.barcodeQrGapPx === 'number' && isValidBarcodeQrGapPx(parsed.barcodeQrGapPx)
          ? parsed.barcodeQrGapPx
          : defaults.barcodeQrGapPx,
      defaultShowAnswerSheet:
        typeof parsed.defaultShowAnswerSheet === 'boolean'
          ? parsed.defaultShowAnswerSheet
          : defaults.defaultShowAnswerSheet,
      qrBaseUrl:
        typeof parsed.qrBaseUrl === 'string' && parsed.qrBaseUrl.trim()
          ? parsed.qrBaseUrl.trim()
          : defaults.qrBaseUrl,
    };
  } catch {
    return defaults;
  }
}

export function saveSiteSettings(settings: SiteSettings): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* Ignore storage quota or private-mode errors */
  }
}
