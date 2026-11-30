
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],

  // GitHub Pages serves LifeOS from /LifeOS/
  // Local development continues to use /
  base: command === 'build' ? '/LifeOS/' : '/',

  server: {
    port: 5173,

    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
  },
}));
