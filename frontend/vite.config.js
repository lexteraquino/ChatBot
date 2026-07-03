import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Proxy /api calls to the Express backend during development.
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
