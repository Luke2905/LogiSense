import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const managementTarget = env.VITE_API_URL_MANAGEMENT

  if (!managementTarget) {
    throw new Error('A variável VITE_API_URL_MANAGEMENT não foi definida no .env.')
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: managementTarget,
          changeOrigin: true,
        },
        '/login': {
          target: managementTarget,
          changeOrigin: true,
        },
        '/usuarios': {
          target: managementTarget,
          changeOrigin: true,
        },
        '/perfis': {
          target: managementTarget,
          changeOrigin: true,
        }
      }
    }
  }
})
