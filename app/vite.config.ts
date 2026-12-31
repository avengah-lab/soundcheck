/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { VitePWA } from 'vite-plugin-pwa';

// `--mode https` enables a self-signed certificate so a phone on the same
// Wi-Fi can load the app over HTTPS (service workers need a secure context).
// BASE_PATH lets the same build run at a sub-path, e.g. GitHub Pages at /soundcheck/.
const base = process.env.BASE_PATH ?? '/';

export default defineConfig(({ mode }) => ({
  base,
  plugins: [
    react(),
    ...(mode === 'https' ? [basicSsl()] : []),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*.svg', 'icons/*.png'],
      manifest: {
        name: 'SoundCheck — Live Sound Toolkit',
        short_name: 'SoundCheck',
        description: 'Pocket live-sound reference: EQ, dynamics, FX, troubleshooting and console walkthroughs. Works offline.',
        theme_color: '#151311',
        background_color: '#121110',
        display: 'standalone',
        orientation: 'any',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // App shell + all content is bundled, so precaching gives full offline use.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,json}'],
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        // Never cache API calls (optional AI coach) — they may carry user questions.
        runtimeCaching: []
      },
      devOptions: { enabled: false }
    })
  ],
  build: { chunkSizeWarningLimit: 900 },
  server: { host: true, proxy: { '/api': 'http://127.0.0.1:8787' } },
  preview: { host: true, proxy: { '/api': 'http://127.0.0.1:8787' } },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts'],
    css: false
  }
}));
