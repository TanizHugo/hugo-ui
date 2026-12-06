import { defineConfig } from '@playwright/test'
import { previewUrl, previewConfig } from './scripts/preview-identity'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 30_000,
  fullyParallel: true,
  workers: 2,
  retries: 0,
  reporter: 'list',
  globalSetup: './tests/browser/global-setup.ts',
  use: {
    baseURL: previewUrl,
    viewport: { width: 1440, height: 960 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.HUGO_UI_CHROMIUM },
  },
  webServer: {
    command: 'npm run dev',
    url: new URL(previewConfig.identityPath, previewUrl).href,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
