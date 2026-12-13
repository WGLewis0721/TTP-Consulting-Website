import { defineConfig } from 'vite';
import { resolve } from 'node:path';
const pages = ['index.html', 'services/index.html', 'about/index.html', 'book-a-consultation/index.html', 'privacy/index.html', '404.html'];
export default defineConfig({
  base: process.env.TTP_PREVIEW_BASE || '/',
  build: { rollupOptions: { input: pages.map(page => resolve(import.meta.dirname, page)) } },
  server: { port: 5173 },
});
