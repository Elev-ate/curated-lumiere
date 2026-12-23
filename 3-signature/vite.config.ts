
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  base: '/signature/',

  server: {
    host: '0.0.0.0',
  },

  build: {
    outDir: '../dist/signature',
    emptyOutDir: true,
    sourcemap: true,
  },
});
