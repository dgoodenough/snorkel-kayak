import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves from /snorkel-kayak/ out of the docs/ folder on main
export default defineConfig({
  plugins: [react()],
  base: '/snorkel-kayak/',
  build: { outDir: 'docs' },
})
