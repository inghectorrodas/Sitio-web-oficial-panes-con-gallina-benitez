import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const SPA_SUBPAGES = [
  'carrito',
  'pedido',
  'menu',
  'nosotros',
  'redes',
  'social',
  'contacto',
];

function spaSubpageHtmlPlugin(): Plugin {
  return {
    name: 'spa-subpage-html',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const html = fs.readFileSync(indexPath, 'utf-8');

      // Fallback 404.html for GitHub Pages / Cloudflare Pages / S3
      fs.writeFileSync(path.join(distDir, '404.html'), html, 'utf-8');

      // Physical route directories so Nginx / Apache / Cloud Run return 200 OK on direct load or refresh
      for (const route of SPA_SUBPAGES) {
        const routeDir = path.join(distDir, route);
        fs.mkdirSync(routeDir, {recursive: true});
        fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf-8');
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss(), spaSubpageHtmlPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
