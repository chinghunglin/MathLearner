import { describe, expect, it } from 'vitest';
import {
  isIosSafariUserAgent,
  isStandaloneDisplayMode,
  resolveInstallMode,
} from '../pwaInstall';

describe('pwaInstall helpers', () => {
  it('detects standalone mode from media query or iOS navigator flag', () => {
    expect(isStandaloneDisplayMode(true, false)).toBe(true);
    expect(isStandaloneDisplayMode(false, true)).toBe(true);
    expect(isStandaloneDisplayMode(false, false)).toBe(false);
    expect(isStandaloneDisplayMode(false, undefined)).toBe(false);
  });

  it('identifies iOS Safari and excludes Chrome/Firefox/Edge on iOS', () => {
    const iosSafari =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
    const iosChrome =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0.6312.52 Mobile/15E148 Safari/604.1';
    const desktopChrome =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

    expect(isIosSafariUserAgent(iosSafari)).toBe(true);
    expect(isIosSafariUserAgent(iosChrome)).toBe(false);
    expect(isIosSafariUserAgent(desktopChrome)).toBe(false);
  });

  it('resolves install mode priority correctly', () => {
    expect(
      resolveInstallMode({ isStandalone: true, hasDeferredPrompt: true, isIosSafari: true }),
    ).toBe('installed');
    expect(
      resolveInstallMode({ isStandalone: false, hasDeferredPrompt: true, isIosSafari: false }),
    ).toBe('prompt');
    expect(
      resolveInstallMode({ isStandalone: false, hasDeferredPrompt: false, isIosSafari: true }),
    ).toBe('ios-guide');
    expect(
      resolveInstallMode({ isStandalone: false, hasDeferredPrompt: false, isIosSafari: false }),
    ).toBe('unsupported');
  });
});
