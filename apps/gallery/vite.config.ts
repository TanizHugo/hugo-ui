import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: '@hugo-ui/react/styles.css',
        replacement: fileURLToPath(new URL('../../packages/react/src/styles.css', import.meta.url)),
      },
      {
        find: '@hugo-ui/react',
        replacement: fileURLToPath(new URL('../../packages/react/src/index.ts', import.meta.url)),
      },
    ],
  },
  server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
})
