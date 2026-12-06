import { parseDateCase, type DateCaseDesign } from '../../../../packages/react/src/case-design.ts'
import caseData from '../../../../registry/cases.json' with { type: 'json' }
import uiPackage from '../../../../packages/react/package.json' with { type: 'json' }

function supportedCase(value: unknown): DateCaseDesign {
  const design = parseDateCase(value)
  if (design.baseComponentVersion !== uiPackage.version)
    throw new Error(
      `案例依赖v${design.baseComponentVersion}，当前组件为v${uiPackage.version}，请使用对应组件版本或先迁移案例。`,
    )
  return design
}

export const builtInCases = caseData.map(parseDateCase)
const libraryKey = 'hugo-ui:case-library:v1'
const draftsKey = 'hugo-ui:case-drafts:v1'
type BrowserStorage = Pick<Storage, 'getItem' | 'setItem'>

export function readCaseLibrary(storage: BrowserStorage): {
  items: DateCaseDesign[]
  error: string
} {
  try {
    const raw = storage.getItem(libraryKey)
    if (!raw) return { items: [], error: '' }
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data) || data.length > 100) throw new Error('案例库结构不正确')
    const items = data.map(supportedCase)
    if (
      new Set(items.map((item) => item.id)).size !== items.length ||
      items.some((item) => builtInCases.some((builtin) => builtin.id === item.id))
    )
      throw new Error('案例编号冲突')
    return { items, error: '' }
  } catch {
    return { items: [], error: '本机案例数据无法读取，原数据未改动；请先恢复数据或导出当前案例。' }
  }
}
export function writeCaseLibrary(items: DateCaseDesign[], storage: BrowserStorage): void {
  if (readCaseLibrary(storage).error)
    throw new Error('原案例库无法读取，已阻止覆盖。请先恢复原数据。')
  if (items.length > 100) throw new Error('本机案例最多保存100个，请先导出需要保留的案例。')
  const checked = items.map(supportedCase)
  if (
    new Set(checked.map((item) => item.id)).size !== checked.length ||
    checked.some((item) => builtInCases.some((builtin) => builtin.id === item.id))
  )
    throw new Error('案例编号冲突，不能覆盖内置案例')
  try {
    storage.setItem(libraryKey, JSON.stringify(checked))
  } catch {
    throw new Error('浏览器未允许保存，请导出JSON保留当前案例。')
  }
}
export function readCaseDrafts(storage: BrowserStorage): Record<string, DateCaseDesign> {
  try {
    const data: unknown = JSON.parse(storage.getItem(draftsKey) ?? '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    const result: Record<string, DateCaseDesign> = {}
    for (const [id, value] of Object.entries(data).slice(0, 100)) {
      try {
        const parsed = supportedCase(value)
        if (parsed.id === id) result[id] = parsed
      } catch {
        /* 其他草稿仍可恢复 */
      }
    }
    return result
  } catch {
    return {}
  }
}
export function writeCaseDrafts(
  drafts: Record<string, DateCaseDesign>,
  storage: BrowserStorage,
): boolean {
  try {
    storage.setItem(draftsKey, JSON.stringify(drafts))
    return true
  } catch {
    return false
  }
}
export function decodeCaseFile(raw: string): DateCaseDesign {
  if (new TextEncoder().encode(raw).byteLength > 128 * 1024)
    throw new Error('案例文件不能超过128KB')
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    throw new Error('这不是有效的JSON案例文件')
  }
  return supportedCase(data)
}
