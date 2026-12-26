import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about.html'),
        engineering: resolve(__dirname, 'engineering.html'),
        products: resolve(__dirname, 'products.html'),
        forgix: resolve(__dirname, 'products/forgix.html'),
        keevo: resolve(__dirname, 'products/keevo.html'),
        kinora: resolve(__dirname, 'products/kinora-os.html'),
        opensource: resolve(__dirname, 'open-source.html'),
        docs: resolve(__dirname, 'docs.html'),
        downloads: resolve(__dirname, 'downloads.html'),
        updates: resolve(__dirname, 'updates.html'),
        contact: resolve(__dirname, 'contact.html'),
        notfound: resolve(__dirname, '404.html'),
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
