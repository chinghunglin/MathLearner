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

  useEffect(() => {
    const styleId = 'math-learner-print-margin';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print { @page { size: A4 portrait; margin: ${siteSettings.printMarginMm}mm; } }`;
  }, [siteSettings.printMarginMm]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [path]);

  const isVerticalTool = path.startsWith('#/tools/vertical-add-sub');
  const isAnswerPage = path.startsWith('#/ans');
  const isSettingsPage = path.startsWith('#/settings');
  const isGuidePage = path.startsWith('#/guide/');
  const guideToolId = isGuidePage ? path.slice('#/guide/'.length) : '';
  const genericToolId = path.startsWith('#/tools/') ? path.slice('#/tools/'.length) : '';
  const genericSpec = !isVerticalTool && genericToolId ? getToolSpecById(genericToolId) : null;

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
      {!isVerticalTool && !genericSpec && !isGuidePage && !isAnswerPage && !isSettingsPage && (
        <HomePage />
      )}
    </div>
  );
};

export default App;
