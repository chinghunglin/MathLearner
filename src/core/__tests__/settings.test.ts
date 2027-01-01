import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BARCODE_QR_GAP_PX,
  DEFAULT_BARCODE_WIDTH_PX,
  DEFAULT_DIGIT_SPACING_PCT,
  DEFAULT_PRINT_MARGIN_MM,
  DEFAULT_QR_CODE_SIZE_PX,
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
  MAX_DIGIT_SPACING_PCT,
  MAX_PRINT_MARGIN_MM,
  MAX_QR_CODE_SIZE_PX,
  MIN_BARCODE_QR_GAP_PX,
  MIN_BARCODE_WIDTH_PX,
  MIN_DIGIT_SPACING_PCT,
  MIN_PRINT_MARGIN_MM,
  MIN_QR_CODE_SIZE_PX,
  validateWorksheetFontScale,
} from '../settings';

describe('worksheet font scale validation', () => {
  it('accepts strictly increasing integers within 8..100', () => {
    expect(validateWorksheetFontScale({ sm: 8, md: 20, lg: 40, xl: 100 }).valid).toBe(true);
    expect(validateWorksheetFontScale({ sm: 18, md: 24, lg: 30, xl: 40 }).valid).toBe(true);
  });

  it('rejects values outside 8..100 or non-integers', () => {
    expect(validateWorksheetFontScale({ sm: 7, md: 20, lg: 30, xl: 40 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 18, md: 24, lg: 30, xl: 101 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 18.5, md: 24, lg: 30, xl: 40 }).valid).toBe(false);
  });

  it('rejects equal or decreasing adjacent levels', () => {
    expect(validateWorksheetFontScale({ sm: 20, md: 20, lg: 30, xl: 40 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 20, md: 25, lg: 24, xl: 40 }).valid).toBe(false);
    expect(validateWorksheetFontScale({ sm: 20, md: 25, lg: 30, xl: 30 }).valid).toBe(false);
  });

  it('validates column gap range 0..60 integers', () => {
    expect(isValidColGapPx(0)).toBe(true);
    expect(isValidColGapPx(6)).toBe(true);
    expect(isValidColGapPx(60)).toBe(true);
    expect(isValidColGapPx(-1)).toBe(false);
    expect(isValidColGapPx(61)).toBe(false);
    expect(isValidColGapPx(12.5)).toBe(false);
  });

  it('validates barcode width range and defaults', () => {
    expect(isValidBarcodeWidthPx(MIN_BARCODE_WIDTH_PX)).toBe(true);
    expect(isValidBarcodeWidthPx(DEFAULT_BARCODE_WIDTH_PX)).toBe(true);
    expect(isValidBarcodeWidthPx(MAX_BARCODE_WIDTH_PX)).toBe(true);
    expect(isValidBarcodeWidthPx(MIN_BARCODE_WIDTH_PX - 1)).toBe(false);
    expect(isValidBarcodeWidthPx(MAX_BARCODE_WIDTH_PX + 1)).toBe(false);
    expect(isValidBarcodeWidthPx(200.5)).toBe(false);
  });

  it('validates QR code size range and defaults', () => {
    expect(isValidQrCodeSizePx(MIN_QR_CODE_SIZE_PX)).toBe(true);
    expect(isValidQrCodeSizePx(DEFAULT_QR_CODE_SIZE_PX)).toBe(true);
    expect(isValidQrCodeSizePx(MAX_QR_CODE_SIZE_PX)).toBe(true);
    expect(isValidQrCodeSizePx(MIN_QR_CODE_SIZE_PX - 1)).toBe(false);
    expect(isValidQrCodeSizePx(MAX_QR_CODE_SIZE_PX + 1)).toBe(false);
    expect(isValidQrCodeSizePx(76.5)).toBe(false);
  });

  it('includes enlarged barcode, QR, 30px barcode-QR gap, and 1cm print margin defaults', () => {
    const defaults = getDefaultSiteSettings();
    expect(defaults.barcodeWidthPx).toBe(DEFAULT_BARCODE_WIDTH_PX);
    expect(defaults.qrCodeSizePx).toBe(DEFAULT_QR_CODE_SIZE_PX);
    expect(defaults.barcodeQrGapPx).toBe(DEFAULT_BARCODE_QR_GAP_PX);
    expect(DEFAULT_BARCODE_QR_GAP_PX).toBe(30);
    expect(defaults.printMarginMm).toBe(DEFAULT_PRINT_MARGIN_MM);
    expect(DEFAULT_PRINT_MARGIN_MM).toBe(10);
    expect(defaults.digitSpacingPct).toBe(DEFAULT_DIGIT_SPACING_PCT);
    expect(DEFAULT_DIGIT_SPACING_PCT).toBe(12);
    expect(digitSpacingPctToEm(DEFAULT_DIGIT_SPACING_PCT)).toBe(0.12);
  });

  it('validates digit spacing range in hundredths of em', () => {
    expect(isValidDigitSpacingPct(MIN_DIGIT_SPACING_PCT)).toBe(true);
    expect(isValidDigitSpacingPct(DEFAULT_DIGIT_SPACING_PCT)).toBe(true);
    expect(isValidDigitSpacingPct(MAX_DIGIT_SPACING_PCT)).toBe(true);
    expect(isValidDigitSpacingPct(MIN_DIGIT_SPACING_PCT - 1)).toBe(false);
    expect(isValidDigitSpacingPct(MAX_DIGIT_SPACING_PCT + 1)).toBe(false);
    expect(isValidDigitSpacingPct(12.5)).toBe(false);
  });

  it('validates barcode-QR gap range in px', () => {
    expect(isValidBarcodeQrGapPx(MIN_BARCODE_QR_GAP_PX)).toBe(true);
    expect(isValidBarcodeQrGapPx(DEFAULT_BARCODE_QR_GAP_PX)).toBe(true);
    expect(isValidBarcodeQrGapPx(MAX_BARCODE_QR_GAP_PX)).toBe(true);
    expect(isValidBarcodeQrGapPx(MIN_BARCODE_QR_GAP_PX - 1)).toBe(false);
    expect(isValidBarcodeQrGapPx(MAX_BARCODE_QR_GAP_PX + 1)).toBe(false);
    expect(isValidBarcodeQrGapPx(30.5)).toBe(false);
  });

  it('validates print margin range in mm', () => {
    expect(isValidPrintMarginMm(MIN_PRINT_MARGIN_MM)).toBe(true);
    expect(isValidPrintMarginMm(DEFAULT_PRINT_MARGIN_MM)).toBe(true);
    expect(isValidPrintMarginMm(MAX_PRINT_MARGIN_MM)).toBe(true);
    expect(isValidPrintMarginMm(MIN_PRINT_MARGIN_MM - 1)).toBe(false);
    expect(isValidPrintMarginMm(MAX_PRINT_MARGIN_MM + 1)).toBe(false);
    expect(isValidPrintMarginMm(10.5)).toBe(false);
  });
});
