import React, { useEffect, useState } from 'react';
import { loadSiteSettings, saveSiteSettings, SiteSettings } from './core/settings';
import { getToolSpecById } from './core/tools/registry';
import { Navbar } from './components/Navbar';
import { AnswerLookupPage } from './pages/AnswerLookupPage';
import { GenericToolPage } from './pages/GenericToolPage';
import { HomePage } from './pages/HomePage';
import { SettingsPage } from './pages/SettingsPage';
import { ToolGuidePage } from './pages/ToolGuidePage';
import { VerticalAddSubPage } from './pages/VerticalAddSubPage';

interface ParsedHash {
  path: string;
  code: string;
}

const HOME_SCROLL_STORAGE_KEY = 'mathlearner_home_scroll_y';

function readSavedHomeScrollY(): number {
  try {
    const raw = window.sessionStorage.getItem(HOME_SCROLL_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function parseHashRoute(hash: string): ParsedHash {
  const cleaned = hash || '#/';
  const [pathPart, queryPart] = cleaned.split('?');
  const params = new URLSearchParams(queryPart || '');
  return {
    path: pathPart || '#/',
    code: params.get('c') || '',
  };
}

export const App: React.FC = () => {
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => loadSiteSettings());

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const onHashChange = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const updateSiteSettings = (next: SiteSettings) => {
    setSiteSettings(next);
    saveSiteSettings(next);
  };

  const navigate = (nextHash: string) => {
    window.location.hash = nextHash;
    setHash(nextHash);
  };

  const { path, code } = parseHashRoute(hash);

  const isVerticalTool = path.startsWith('#/tools/vertical-add-sub');
  const isAnswerPage = path.startsWith('#/ans');
  const isSettingsPage = path.startsWith('#/settings');
  const isGuidePage = path.startsWith('#/guide/');
  const guideToolId = isGuidePage ? path.slice('#/guide/'.length) : '';
  const genericToolId = path.startsWith('#/tools/') ? path.slice('#/tools/'.length) : '';
  const genericSpec = !isVerticalTool && genericToolId ? getToolSpecById(genericToolId) : null;
  const isHomePage = !isVerticalTool && !genericSpec && !isGuidePage && !isAnswerPage && !isSettingsPage;

  useEffect(() => {
    if (!path.startsWith('#/tools/')) {
      document.title = '學數研究 - 國小數學學習工具';
    }
    if (isHomePage) {
      const savedY = readSavedHomeScrollY();
      const frameId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, left: 0, behavior: 'auto' });
      });
      return () => window.cancelAnimationFrame(frameId);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [path, isHomePage]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar currentRoute={path} />

      {isVerticalTool && (
        <VerticalAddSubPage siteSettings={siteSettings} onUpdateSiteSettings={updateSiteSettings} />
      )}
      {genericSpec && <GenericToolPage spec={genericSpec} siteSettings={siteSettings} />}
      {isGuidePage && <ToolGuidePage toolId={guideToolId} />}
      {isAnswerPage && (
        <AnswerLookupPage
          initialCode={code}
          uiFontSize={siteSettings.uiFontSize}
          digitSpacingPct={siteSettings.digitSpacingPct}
          printMarginMm={siteSettings.printMarginMm}
          barcodeWidthPx={siteSettings.barcodeWidthPx}
          qrCodeSizePx={siteSettings.qrCodeSizePx}
          barcodeQrGapPx={siteSettings.barcodeQrGapPx}
          onCodeChange={(nextCode) => navigate(`#/ans?c=${encodeURIComponent(nextCode)}`)}
        />
      )}
      {isSettingsPage && (
        <SettingsPage settings={siteSettings} onUpdate={updateSiteSettings} />
      )}
      {isHomePage && <HomePage />}
    </div>
  );
};

export default App;
