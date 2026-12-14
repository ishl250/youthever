import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Give every deployment a fresh service-worker cache version so open
      // tabs detect the update, activate it and reload automatically.
      {
        name: 'version-service-worker',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const serviceWorkerPath = path.resolve(import.meta.dirname, 'dist/service-worker.js');
          if (!fs.existsSync(serviceWorkerPath)) {
            return;
          }
          const buildVersion = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
          const source = fs.readFileSync(serviceWorkerPath, 'utf8');
          fs.writeFileSync(
            serviceWorkerPath,
            source.replace(
              /const CACHE_NAME = '[^']+';/,
              `const CACHE_NAME = 'yetf-shell-${buildVersion}';`
            )
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      proxy: {
        '/api': {
          target: 'https://youthevertaskforce.onrender.com',
          changeOrigin: true,
        },
      },
      // Set DISABLE_HMR=true to disable hot reload and file watching in
      // constrained environments.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
