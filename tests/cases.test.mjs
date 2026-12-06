import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseDateCase, accentText } from '../packages/react/src/case-design.ts'
import {
  builtInCases,
  readCaseLibrary,
  writeCaseLibrary,
  decodeCaseFile,
} from '../apps/gallery/src/cases/repository.ts'
import { buildCaseReference } from '../apps/gallery/src/cases/reference.ts'

const fixture = () => structuredClone(builtInCases[1])
const memory = () => {
  const data = new Map()
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}
test('三个独立案例版本一致且始终为试验状态', () => {
  const version = JSON.parse(
    readFileSync(new URL('../packages/react/package.json', import.meta.url)),
  ).version
  assert.equal(builtInCases.length, 3)
  assert.equal(new Set(builtInCases.map((c) => c.id)).size, 3)
  for (const c of builtInCases) {
    assert.equal(c.baseComponentVersion, version)
    assert.equal(c.status, 'experimental')
  }
  assert.equal(accentText('#ffffff'), '#101722')
  assert.equal(accentText('#000000'), '#ffffff')
})
test('案例导入只接受限定参数，拒绝任意字体、CSS与越界数值', () => {
  for (const appearance of [
    { font: 'url(https://example.invalid/font)' },
    { accent: 'red; position:fixed' },
    { radius: 25 },
    { fontSize: 10 },
    { daySize: 100 },
    { fontWeight: 900 },
  ]) {
    const c = fixture()
    Object.assign(c.appearance, appearance)
    assert.throws(() => parseDateCase(c))
  }
  const c = fixture()
  c.html = '<script>bad</script>'
  c.appearance.css = 'body{display:none}'
  const checked = parseDateCase(c)
  assert.equal(checked.html, undefined)
  assert.equal(checked.appearance.css, undefined)
  assert.throws(() => decodeCaseFile('x'))
  assert.throws(() => decodeCaseFile(' '.repeat(128 * 1024 + 1)))
  assert.throws(() => parseDateCase({ ...fixture(), schemaVersion: 2 }))
  assert.throws(
    () => decodeCaseFile(JSON.stringify({ ...fixture(), baseComponentVersion: '99.0.0' })),
    /对应组件版本/,
  )
})
test('案例另存往返，不覆盖内置编号或损坏的原案例库', () => {
  const storage = memory(),
    c = { ...fixture(), id: 'case-personal', name: '我的案例' }
  writeCaseLibrary([c], storage)
  assert.deepEqual(readCaseLibrary(storage).items, [c])
  assert.throws(() => writeCaseLibrary([fixture()], storage), /内置案例/)
  assert.throws(() => writeCaseLibrary([c, c], storage), /编号冲突/)
  storage.setItem('hugo-ui:case-library:v1', '{broken')
  assert.ok(readCaseLibrary(storage).error)
  assert.throws(() => writeCaseLibrary([c], storage), /阻止覆盖/)
  assert.equal(storage.getItem('hugo-ui:case-library:v1'), '{broken')
})
test('AI引用带完整当前快照、真实文件路径和兼容边界', () => {
  const c = fixture()
  c.appearance.radius = 23
  c.interaction.applyMode = 'immediate'
  const ref = buildCaseReference(c, 'reference', false)
  assert.ok(ref.includes(JSON.stringify(c, null, 2)))
  assert.ok(ref.includes('不要声称已复用 React 组件或已兼容Vue'))
  assert.ok(ref.includes('本机开发版本'))
  for (const source of ['DateRangeCase.tsx', 'case-styles.css', 'case-design.ts'])
    assert.ok(ref.includes(source))
})
