import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  // served from https://<user>.github.io/webdev-feature-4/ on GitHub Pages
  base: '/webdev-feature-4/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
       parse: path.resolve(__dirname, './node_modules/parse/dist/parse.min.js')
    },
  },
})