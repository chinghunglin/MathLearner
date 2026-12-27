import React, { useState } from 'react';
import { usePwaInstall } from '../core/pwaInstall';
import { Logo } from './Logo';

interface NavbarProps {
  currentRoute: string;
}

interface NavItem {
  label: string;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: '數學工具首頁', route: '#/' },
  { label: '直式加減', route: '#/tools/vertical-add-sub' },
  { label: '掃碼對答案', route: '#/ans' },
  { label: '網站設定', route: '#/settings' },
];

function isRouteActive(currentRoute: string, itemRoute: string): boolean {
  if (itemRoute === '#/') {
    return currentRoute === '' || currentRoute === '#' || currentRoute === '#/';
  }
  return currentRoute.startsWith(itemRoute);
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute }) => {
  const { installMode, triggerInstall } = usePwaInstall();
  const [showIosTip, setShowIosTip] = useState<boolean>(false);

  const canShowInstallButton = installMode === 'prompt' || installMode === 'ios-guide';

  const handleInstallClick = () => {
    if (installMode === 'prompt') {
      void triggerInstall();
      return;
    }
    setShowIosTip((prev) => !prev);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <a href="#/" className="inline-block text-left focus:outline-none">
          <Logo />
        </a>

        <nav className="relative flex flex-wrap items-center gap-1.5 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(currentRoute, item.route);
            return (
              <a
                key={item.route}
                href={item.route}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {canShowInstallButton && (
            <button
              type="button"
              onClick={handleInstallClick}
              title="安裝到電腦或手機，離線也能使用"
              className="cursor-pointer rounded-lg border border-teal-600 bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-800 transition hover:bg-teal-100"
            >
              安裝離線 App
            </button>
          )}
          <span
            title="最後更新版本（台灣時間）"
            className="ml-1 rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-bold text-slate-500"
          >
            {__APP_VERSION__}
          </span>

          {showIosTip && installMode === 'ios-guide' && (
            <div className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-teal-200 bg-white p-3 text-xs text-slate-700 shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <p className="leading-relaxed">
                  請點選 Safari 的 <span className="font-extrabold text-teal-800">分享</span> 按鈕，再選擇{' '}
                  <span className="font-extrabold text-teal-800">加入主畫面</span>，即可離線使用。
                </p>
                <button
                  type="button"
                  onClick={() => setShowIosTip(false)}
                  aria-label="關閉提示"
                  className="cursor-pointer font-bold text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
