import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': {
        target: loadEnv(mode, process.cwd(), '').API_PROXY_TARGET || 'http://127.0.0.1:8000',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('error', (_error, _request, response) => {
            if (typeof response.writeHead === 'function' && !response.headersSent && !response.writableEnded) {
              response.writeHead(502, { 'Content-Type': 'text/plain' }).end('Gateway indisponível')
            }
          })
        },
      },
    },
  },
}))