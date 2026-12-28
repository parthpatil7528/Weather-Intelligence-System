import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true
      },
      manifest: {
        name: 'Weather Intelligence System',
        short_name: 'WeatherIntel',
        description: 'Reliability-Aware Weather Decision Support System',
        theme_color: '#0b1120',
        background_color: '#0b1120',
        display: 'standalone',
        icons: []
      }
    })
  ],
  server: {
    port: 5173
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/tests/setup.js'
  }
});
