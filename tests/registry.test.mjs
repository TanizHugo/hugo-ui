import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, sep } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const registry = JSON.parse(
  readFileSync(new URL('../registry/components.json', import.meta.url), 'utf8'),
)
const pkg = JSON.parse(
  readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8'),
)
test('每个AI引用都指向仓库内真实文件，且包版本一致', () => {
  assert.equal(new Set(registry.map((c) => c.id)).size, registry.length)
  for (const entry of registry) {
    assert.equal(entry.version, pkg.version)
    for (const key of ['source', 'example', 'spec']) {
      const path = resolve(root, entry[key])
      assert.ok(path.startsWith(resolve(root) + sep), `${entry.id}路径越界`)
      assert.ok(existsSync(path), `${entry.id}缺少${key}`)
    }
    assert.ok(['experimental', 'approved', 'deprecated'].includes(entry.status))
    if (entry.status === 'approved')
      assert.ok(
        entry.approval?.evidence && entry.approval?.version === entry.version,
        '认可必须有版本与依据',
      )
  }
})
