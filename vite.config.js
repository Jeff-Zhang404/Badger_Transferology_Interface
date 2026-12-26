import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: '/Badger_Transferology_Interface/',
  server: {
    proxy: mode === 'api' ? { '/api/bookmarks': 'http://127.0.0.1:8000' } : {},
  },
  build: {
    outDir: 'docs'
  }
}))
