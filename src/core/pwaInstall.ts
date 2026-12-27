import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type PwaInstallMode = 'installed' | 'prompt' | 'ios-guide' | 'unsupported';

export interface ResolveInstallModeInput {
  isStandalone: boolean;
  hasDeferredPrompt: boolean;
  isIosSafari: boolean;
}

export function isStandaloneDisplayMode(
  matchMediaStandalone: boolean,
  navigatorStandalone?: boolean,
): boolean {
  return matchMediaStandalone || navigatorStandalone === true;
}

export function isIosSafariUserAgent(userAgent: string): boolean {
  const isIosDevice = /iPad|iPhone|iPod/i.test(userAgent);
  const isSafariEngine = /Safari/i.test(userAgent);
  const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent);
  return isIosDevice && isSafariEngine && !isOtherIosBrowser;
}

export function resolveInstallMode(input: ResolveInstallModeInput): PwaInstallMode {
  if (input.isStandalone) {
    return 'installed';
  }
  if (input.hasDeferredPrompt) {
    return 'prompt';
  }
  if (input.isIosSafari) {
    return 'ios-guide';
  }
  return 'unsupported';
}

function detectCurrentStandalone(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const mediaMatch = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return isStandaloneDisplayMode(mediaMatch, nav.standalone);
}

function detectCurrentIosSafari(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return isIosSafariUserAgent(window.navigator.userAgent);
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => detectCurrentStandalone());
  const [isIosSafari] = useState<boolean>(() => detectCurrentIosSafari());

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) {
      return false;
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const installMode = resolveInstallMode({
    isStandalone,
    hasDeferredPrompt: deferredPrompt !== null,
    isIosSafari,
  });

  return { installMode, triggerInstall };
}
