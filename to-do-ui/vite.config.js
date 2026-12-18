import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  optimizeDeps: {
    rolldownOptions: {
      moduleTypes: { '.js': 'jsx' },
    },
  },
  build: {
    rolldownOptions: {
      moduleTypes: { '.js': 'jsx' },
      transform: {
        jsx: { runtime: 'automatic' },
      },
    },
  },
  oxc: {
    include: /\.[jt]sx?$/,
  },
  plugins: [react()],
})
