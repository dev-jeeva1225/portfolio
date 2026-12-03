import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' keeps asset paths relative, so the build works on Vercel,
// Netlify, GitHub Pages (project or user page) or any static host.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
