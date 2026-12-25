import React from 'react';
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
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <a href="#/" className="inline-block text-left focus:outline-none">
          <Logo />
        </a>

        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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
          <span
            title="最後更新版本（台灣時間）"
            className="ml-1 rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-bold text-slate-500"
          >
            {__APP_VERSION__}
          </span>
        </nav>
      </div>
    </header>
  );
};
