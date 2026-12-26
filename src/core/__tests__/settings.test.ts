import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BARCODE_WIDTH_PX,
  DEFAULT_QR_CODE_SIZE_PX,
  getDefaultSiteSettings,
  isValidBarcodeWidthPx,
  isValidColGapPx,
  isValidQrCodeSizePx,
  MAX_BARCODE_WIDTH_PX,
  MAX_QR_CODE_SIZE_PX,
  MIN_BARCODE_WIDTH_PX,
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

  it('includes enlarged barcode and QR defaults in site settings', () => {
    const defaults = getDefaultSiteSettings();
    expect(defaults.barcodeWidthPx).toBe(DEFAULT_BARCODE_WIDTH_PX);
    expect(defaults.qrCodeSizePx).toBe(DEFAULT_QR_CODE_SIZE_PX);
  });
});
