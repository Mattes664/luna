import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base './' => funguje na https://<uzivatel>.github.io/<repozitar>/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Luna – menštruačný kalendár',
        short_name: 'Luna',
        description: 'Súkromný menštruačný kalendár. Dáta zostávajú len vo vašom zariadení.',
        lang: 'sk',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#FFF8F2',
        theme_color: '#F0707F',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] }
    })
  ]
});
