import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

function collectLatestMtimeMs(dirPath: string): number {
  if (!fs.existsSync(dirPath)) {
    return 0;
  }
  const stat = fs.statSync(dirPath);
  if (stat.isFile()) {
    return stat.mtimeMs;
  }
  let latest = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    const candidate = entry.isDirectory()
      ? collectLatestMtimeMs(fullPath)
      : fs.statSync(fullPath).mtimeMs;
    if (candidate > latest) {
      latest = candidate;
    }
  }
  return latest;
}

function getLatestTimestampMs(): number {
  if (process.env.CI === 'true') {
    try {
      const sec = Number(execSync('git log -1 --format=%ct', { encoding: 'utf8' }).trim());
      if (Number.isFinite(sec) && sec > 0) {
        return sec * 1000;
      }
    } catch {
      /* Fallback to filesystem mtime */
    }
  }
  const targets = ['src', 'public', 'index.html', 'package.json'];
  const latest = Math.max(...targets.map((t) => collectLatestMtimeMs(path.resolve(__dirname, t))));
  return latest > 0 ? latest : Date.now();
}

function formatVersionTaipei(timestampMs: number): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(timestampMs));

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = map.hour === '24' ? '00' : map.hour;
  return `v${map.year}-${map.month}-${map.day} ${hour}${map.minute}`;
}

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(formatVersionTaipei(getLatestTimestampMs())),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icon.svg',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-maskable-512x512.png',
      ],
      manifest: {
        name: '學數研究 - 國小數學練習題產生器',
        short_name: '學數研究',
        description: '國小數學直式計算學習單產生器與離線掃碼對答案工具',
        theme_color: '#0f766e',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: './',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
});
