import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import previewConfig from '../../config/preview.json' with { type: 'json' }
import uiPackage from '../../packages/react/package.json' with { type: 'json' }

const workspaceRoot = fileURLToPath(new URL('../..', import.meta.url))
const normalizedRoot = workspaceRoot.replace(/\\/g, '/').replace(/\/$/, '')
const basePath = process.env.VITE_BASE_PATH || '/'
const exposedRoot = process.env.VITE_HUGO_UI_ROOT || normalizedRoot

function previewIdentity(request: IncomingMessage, response: ServerResponse, next: () => void) {
  if (request.url?.split('?')[0] !== previewConfig.identityPath) return next()
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('X-Hugo-UI-Project', previewConfig.project)
  response.end(
    JSON.stringify({
      project: previewConfig.project,
      root: workspaceRoot,
      version: uiPackage.version,
    }),
  )
}

export default defineConfig({
  base: basePath,
  define: {
    __HUGO_UI_ROOT__: JSON.stringify(exposedRoot),
  },
  plugins: [
    react(),
    {
      name: 'hugo-ui-preview-identity',
      configureServer(server) {
        server.middlewares.use(previewIdentity)
      },
      configurePreviewServer(server) {
        server.middlewares.use(previewIdentity)
      },
    },
  ],
  resolve: {
    alias: [
      {
        find: '@hugo-ui/tokens',
        replacement: fileURLToPath(new URL('../../packages/tokens/src/index.ts', import.meta.url)),
      },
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
  server: {
    host: previewConfig.host,
    port: previewConfig.devPort,
    strictPort: true,
    fs: { allow: [workspaceRoot] },
  },
  preview: { host: previewConfig.host, port: previewConfig.previewPort, strictPort: true },
  build: {
    rollupOptions: {
      input: {
        gallery: fileURLToPath(new URL('./index.html', import.meta.url)),
        casePreview: fileURLToPath(new URL('./case-preview.html', import.meta.url)),
      },
    },
  },
})
