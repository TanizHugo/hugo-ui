import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const env = { ...process.env }
// 用户的Windows代码与测试工具统一放D盘；其他机器尊重已有环境配置。
if (process.platform === 'win32' && !env.PLAYWRIGHT_BROWSERS_PATH)
  env.PLAYWRIGHT_BROWSERS_PATH = 'D:/.code/playwright-browsers'
const result = spawnSync(
  process.execPath,
  [fileURLToPath(import.meta.resolve('@playwright/test/cli')), ...process.argv.slice(2)],
  { stdio: 'inherit', env },
)
process.exit(result.status ?? 1)
