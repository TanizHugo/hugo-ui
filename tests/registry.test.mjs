import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, sep } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const registry = JSON.parse(
  readFileSync(new URL('../registry/components.json', import.meta.url), 'utf8'),
)
const themes = JSON.parse(readFileSync(new URL('../registry/themes.json', import.meta.url), 'utf8'))
const pkg = JSON.parse(
  readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8'),
)
const tokensPkg = JSON.parse(
  readFileSync(new URL('../packages/tokens/package.json', import.meta.url), 'utf8'),
)

test('每个AI引用都指向仓库内真实文件，且包版本与组件契约字段一致', () => {
  assert.equal(new Set(registry.map((c) => c.id)).size, registry.length)
  assert.equal(tokensPkg.version, pkg.version)
  for (const entry of registry) {
    assert.equal(entry.version, pkg.version)
    for (const key of ['source', 'example', 'spec']) {
      const path = resolve(root, entry[key])
      assert.ok(path.startsWith(resolve(root) + sep), `${entry.id}路径越界`)
      assert.ok(existsSync(path), `${entry.id}缺少${key}`)
    }
    assert.ok(['experimental', 'approved', 'deprecated'].includes(entry.status))
    assert.ok(Array.isArray(entry.anatomy) && entry.anatomy.length > 0, `${entry.id}缺少anatomy`)
    assert.ok(
      Array.isArray(entry.antiPatterns) && entry.antiPatterns.length > 0,
      `${entry.id}缺少antiPatterns`,
    )
    assert.ok(typeof entry.snippet === 'string' && entry.snippet.trim(), `${entry.id}缺少snippet`)
    assert.ok(Array.isArray(entry.vueHints) && entry.vueHints.length > 0, `${entry.id}缺少vueHints`)
    if (entry.status === 'approved')
      assert.ok(
        entry.approval?.evidence && entry.approval?.version === entry.version,
        '认可必须有版本与依据',
      )
  }
})

test('6 套个人风格矩阵与纯 CSS 皮肤资产完整且一致', () => {
  assert.equal(themes.length, 6)
  assert.equal(new Set(themes.map((t) => t.id)).size, 6)
  const cssPath = resolve(root, 'packages/tokens/dist/themes.css')
  assert.ok(existsSync(cssPath), '缺少框架无关纯 CSS 皮肤文件')
  const css = readFileSync(cssPath, 'utf8')
  for (const theme of themes) {
    assert.ok(css.includes(`[data-hugo-theme="${theme.id}"]`), `CSS 缺少主题 ${theme.id}`)
    assert.ok(['light', 'dark'].includes(theme.tone))
    assert.ok(/^#[\da-f]{6}$/i.test(theme.palette.accent), `${theme.id}强调色非法`)
  }
  assert.ok(existsSync(resolve(root, 'docs/ai-design-constitution.md')), '缺少 AI 设计宪法')
  assert.ok(
    existsSync(resolve(root, 'docs/templates/component-spec.template.md')),
    '缺少组件规范模板',
  )
  assert.ok(existsSync(resolve(root, 'docs/templates/theme-pack.template.json')), '缺少风格包模板')
})

test('通用设计原则、三份场景范式与基础样式红线存在且完整', () => {
  for (const rel of [
    'docs/design-principles.md',
    'docs/patterns/dropdown-and-grouping.md',
    'docs/patterns/batch-tag-input.md',
    'docs/patterns/canvas-and-media.md',
  ]) {
    assert.ok(existsSync(resolve(root, rel)), `缺少规范文件 ${rel}`)
  }
  const css = readFileSync(resolve(root, 'packages/react/src/styles.css'), 'utf8')
  for (const marker of [
    'scrollbar-width: thin',
    'width: 6px',
    '.hui-scroll-hidden',
    '.hui-no-native-resize',
    ':focus:not(:focus-visible)',
    ':focus-visible',
    '--hui-info:',
    '--hui-warning:',
    '--hui-success:',
    '--hui-danger:',
  ]) {
    assert.ok(css.includes(marker), `基础样式缺少红线定义 ${marker}`)
  }
})
