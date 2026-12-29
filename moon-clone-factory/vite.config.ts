import { defineConfig } from 'vite';
export default defineConfig(({ mode }) => ({
  base: './',
  define: { __CRAZY__: JSON.stringify(mode === 'crazygames') },
  build: { target: 'es2020', assetsDir: 'bundle', chunkSizeWarningLimit: 2000 },
}));
