import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Served from https://merencalle.github.io/walkquote/ (a GitHub Pages project site),
// so every asset path needs the /walkquote/ prefix - set once here rather than per-file.
export default defineConfig({
  base: '/walkquote/',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'WalkQuote',
        short_name: 'WalkQuote',
        description: 'Walkthrough-to-quote tool for digital signage and security installs.',
        theme_color: '#0d9488',
        background_color: '#f6f7f8',
        display: 'standalone',
        start_url: '/walkquote/',
        scope: '/walkquote/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
    }),
  ],
});
