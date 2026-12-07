import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = fileURLToPath(new URL('..', import.meta.url))
const destination = fileURLToPath(new URL('../.local/packs', import.meta.url))
mkdirSync(destination, { recursive: true })
for (const args of [
  ['run', 'build', '-w', '@hugo-ui/tokens'],
  ['run', 'build', '-w', '@hugo-ui/react'],
  ['pack', '-w', '@hugo-ui/react', '--pack-destination', destination],
]) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: root,
    stdio: 'inherit',
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
