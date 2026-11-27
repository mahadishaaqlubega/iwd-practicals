import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // in development the browser calls /api on the same port and Vite forwards it to Flask
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});
