import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        secure: false,  
        changeOrigin: true,
        // 统一代理：前端统一以 /api 开头，后端真实路径不带 /api
        // 只做一次性去除 /api，避免按接口逐个重写，降低维护成本
        rewrite: (path) => path.replace(/^\/api/, ""),
        
        },
      },
    },
})
