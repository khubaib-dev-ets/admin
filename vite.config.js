import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(),],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@assets': path.resolve(__dirname, './src/assets'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'https://floridainsuranceadmin.appvertices.dev',
        changeOrigin: true,
        secure: false,
      },
      '/adminapi': {
        target: 'https://floridainsuranceadmin.appvertices.dev',
        changeOrigin: true,
        secure: false,
      },
      '/agentapi': {
        target: 'https://floridainsuranceadmin.appvertices.dev',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
