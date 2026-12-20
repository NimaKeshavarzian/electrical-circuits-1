import { defineConfig } from 'vite';

export default defineConfig({
  // Components use string templates, so Vue's runtime template compiler is required.
  resolve: { alias: { vue: 'vue/dist/vue.esm-bundler.js' } },
  // Relative asset paths so the build works from any folder (GitHub Pages, etc.).
  base: './',
});
