import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    // Dev only — proxy /api and /ws to the local Spring Boot backend.
    // In production the CDN/ALB routes these directly; no proxy needed.
    server: {
      port: 5173,
      proxy:
        mode === 'development'
          ? {
              '/api': {
                target: env.VITE_API_BASE_URL || 'http://localhost:8080',
                changeOrigin: true,
              },
              '/ws': {
                target: env.VITE_API_BASE_URL || 'http://localhost:8080',
                ws: true,
                changeOrigin: true,
              },
            }
          : undefined,
    },
    build: {
      sourcemap: mode !== 'production',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/@radix-ui')) return 'radix'
            if (id.includes('node_modules/@tanstack')) return 'query'
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router-dom/')
            )
              return 'vendor'
          },
        },
      },
    },
  }
})
