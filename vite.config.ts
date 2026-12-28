import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative paths: itch.io serves the game from a subfolder (D-095).
  base: './',
  plugins: [react(), tailwindcss()],
})
