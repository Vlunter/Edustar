import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3000,
    host: true
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 4096,
    // 大型依赖优化配置
    rollupOptions: {
      output: {
        manualChunks: {
          // 将大型 AI/ML 库分离为独立 chunk，避免主包过大
          'ai-vendor': ['@xenova/transformers'],
          'ocr-vendor': ['tesseract.js'],
          'pdf-vendor': ['pdfjs-dist']
        }
      }
    },
    // 增加 chunk 大小警告阈值（AI 库体积较大）
    chunkSizeWarningLimit: 1000
  },
  // 优化依赖预构建
  optimizeDeps: {
    include: ['vue', 'pinia', 'vue-router', 'marked'],
    exclude: ['@xenova/transformers', 'tesseract.js', 'pdfjs-dist']
  }
})
