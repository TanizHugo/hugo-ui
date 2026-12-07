import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const env = { ...process.env }
// Windows 浏览器测试工具默认放 G:\.Code\playwright-browsers；已有环境配置时优先尊重。
if (process.platform === 'win32' && !env.PLAYWRIGHT_BROWSERS_PATH)
  env.PLAYWRIGHT_BROWSERS_PATH = 'G:/.Code/playwright-browsers'
const result = spawnSync(
  process.execPath,
  [fileURLToPath(import.meta.resolve('@playwright/test/cli')), ...process.argv.slice(2)],
  { stdio: 'inherit', env },
)
process.exit(result.status ?? 1)
