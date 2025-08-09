import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'
import { viteStaticCopy } from 'vite-plugin-static-copy';

export default defineConfig({
  plugins: [react(),
            tailwindcss(),
            viteStaticCopy({targets: [{src:'background.js',dest:'.'}, {src:'manifest.json',dest:'.'}]})],
  base: './', 
  build: {
    outDir: 'dist',
    manifest: false,
    rollupOptions: {
      input: 'index.html', 
    }
  }
});