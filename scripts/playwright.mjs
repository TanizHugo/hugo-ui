import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const env = { ...process.env }
// Windows 浏览器测试工具优先复用仓库同级目录的 playwright-browsers（自动兼容 D/G 等不同数据盘）；已有环境配置时优先尊重。
if (process.platform === 'win32' && !env.PLAYWRIGHT_BROWSERS_PATH) {
  const sibling = resolve(fileURLToPath(new URL('../..', import.meta.url)), 'playwright-browsers')
  env.PLAYWRIGHT_BROWSERS_PATH = existsSync(sibling) ? sibling : 'G:/.Code/playwright-browsers'
}
const result = spawnSync(
  process.execPath,
  [fileURLToPath(import.meta.resolve('@playwright/test/cli')), ...process.argv.slice(2)],
  { stdio: 'inherit', env },
)
process.exit(result.status ?? 1)
