import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages: set base to repo name
  // Change 'matematyka-mikolaj' to your actual repo name
  base: '/matematyka-mikolaj/',
})
