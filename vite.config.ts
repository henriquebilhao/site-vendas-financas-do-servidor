import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        // Duas páginas: a de vendas e a de obrigado (/obrigado) usada pela Hotmart
        input: {
          main: path.resolve(import.meta.dirname, 'index.html'),
          previa_antes: path.resolve(import.meta.dirname, 'previa/antes/index.html'),
          previa_depois: path.resolve(import.meta.dirname, 'previa/depois/index.html'),
          previa_moldura: path.resolve(import.meta.dirname, 'previa/moldura/index.html'),
          obrigado: path.resolve(import.meta.dirname, 'obrigado/index.html'),
          // Painel /admin (origem das visitas): não indexado, sem Pixel, exige login de admin
          admin: path.resolve(import.meta.dirname, 'admin/2026/index.html'),
          // Isca dos anúncios (captação de leads): diagnóstico financeiro em 2 minutos
          diagnostico: path.resolve(import.meta.dirname, 'diagnostico/index.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
