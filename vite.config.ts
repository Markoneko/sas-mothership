import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Les pages HTML vivent dans app/ pour ne pas entrer en conflit avec la V0
// (index.html et panel.html à la racine, toujours servis par GitHub Pages).
export default defineConfig({
  root: 'app',
  base: './', // chemins relatifs : fonctionne sur GitHub Pages, à la racine comme dans /dev/
  publicDir: resolve(__dirname, 'public'), // portraits générés par tools/portraits/catalogue.mjs
  plugins: [react()],
  server: { port: 3000 },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'app/index.html'),   // point d'entrée Miro (sans interface)
        panel: resolve(__dirname, 'app/panel.html'),   // panneau Miro : interface Comlink
        mobile: resolve(__dirname, 'app/mobile.html'), // fiche téléphone
      },
    },
  },
  test: {
    root: '.',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
  },
});
