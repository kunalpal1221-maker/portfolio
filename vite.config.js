import { defineConfig } from 'vite';

// KEYLIGHT — build config
// - sourcemaps on in dev (Vite default) AND emitted in the production build for easy debugging
// - three.js split into its own chunk so the initial HTML/hero paints before WebGL boots
export default defineConfig({
  base: './',
  build: {
    sourcemap: true,
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
  server: {
    host: true,
    open: true,
  },
});
