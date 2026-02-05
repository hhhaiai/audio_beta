import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// Electron 主进程配置
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'electron.ts'),
        preload: path.resolve(__dirname, 'preload.ts'),
      },
      output: {
        format: 'es',
        entryFileNames: '[name].js',
      },
    },
    outDir: 'dist-electron',
    emptyOutDir: true,
  },
  plugins: [react()],
})
