import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { config as loadDotenv } from 'dotenv'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  // Builds are released, so they must not pick up .env.local: variables that are already set win over it.
  if (command === 'build') {
    loadDotenv({ path: path.resolve(import.meta.dirname, '.env'), quiet: true })
  }

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    optimizeDeps: {
      exclude: ['@react-jvectormap/core', '@react-jvectormap/world'],
    },
    server: {
      port: 5173,
      strictPort: true,
    },
  }
})
