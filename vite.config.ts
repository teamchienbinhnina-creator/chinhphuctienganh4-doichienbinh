import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'favicon-32x32.png',
          'favicon-64x64.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Chinh Phục Tiếng Anh – Đội Chiến Binh',
          short_name: 'Đội Chiến Binh English',
          description:
            'Nền tảng Chinh Phục Tiếng Anh – Đội Chiến Binh theo chương trình Global Success: học theo Unit, Từ vựng, Ngữ pháp, Phonics, Luyện đề HK1–HK2 và 8 trò chơi học tập.',
          lang: 'vi',
          theme_color: '#0F1E3F',
          background_color: '#F0F9FF',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          categories: ['education', 'kids'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          // Precache lightweight app shell assets; leave large lesson images/audio to on-demand runtime cache
          // so initial student page load stays fast on 4G/Wi-Fi.
          globPatterns: ['**/*.{js,css,html,ico,svg,woff,woff2}'],
          globIgnores: ['**/assets/aistudio/**', '**/assets/illustrations/**', '**/src/assets/**'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/__\/auth/, /^\/api\//],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-stylesheets',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: ({request, url}) =>
                request.destination === 'image' &&
                url.origin === self.location.origin &&
                (url.pathname.startsWith('/assets/illustrations/') ||
                  url.pathname.startsWith('/src/assets/images/')),
              handler: 'CacheFirst',
              options: {
                cacheName: 'lesson-game-illustrations-cache',
                expiration: {
                  maxEntries: 260,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: ({request, url}) =>
                request.destination === 'image' && url.origin === self.location.origin,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'local-images-cache',
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Strip unused chat-attachment PDFs/screenshots from production dist/
          // while preserving listening exam audio files (*.wav, *.mp3, *.ogg, *.m4a).
          const distAiStudioDir = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(distAiStudioDir)) {
            for (const entry of fs.readdirSync(distAiStudioDir)) {
              if (!/\.(wav|mp3|ogg|m4a)$/i.test(entry)) {
                fs.rmSync(path.join(distAiStudioDir, entry), {recursive: true, force: true});
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/docx') || id.includes('node_modules/jszip')) {
              return 'vendor-export';
            }
            if (id.includes('/src/data/grade5Questions') || id.includes('/src/data/grade5/')) {
              return 'data-grade5-questions';
            }
            if (id.includes('/src/data/grade5Units')) {
              return 'data-grade5-units';
            }
            if (id.includes('/src/data/mockExams')) {
              return 'data-mock-exams';
            }
            if (id.includes('/src/data/officialQuestions')) {
              return 'data-official-questions';
            }
            if (id.includes('/src/data/phonics')) {
              return 'data-phonics';
            }
            if (id.includes('/src/data/workbookBank/')) {
              if (id.includes('intensiveHk1')) return 'data-wb-intensive-hk1';
              if (id.includes('intensiveHk2')) return 'data-wb-intensive-hk2';
              if (id.includes('advHk1')) return 'data-wb-adv-hk1';
              if (id.includes('advHk2')) return 'data-wb-adv-hk2';
              if (
                id.includes('hk2') ||
                id.includes('unit1') ||
                id.includes('unit20') ||
                id.includes('review3Supplement') ||
                id.includes('review4Supplement')
              ) {
                return 'data-wb-hk2-core';
              }
              return 'data-wb-hk1-core';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
