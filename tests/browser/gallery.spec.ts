import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('范围暂存、应用与取消分开，快捷日期遵守边界', async ({ page }) => {
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  await expect(page.getByRole('heading', { name: '时间范围选择' })).toBeVisible()
  await frame.getByRole('button', { name: '过去7天', exact: true }).click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-01 — 2026-12-03')
  await frame.getByRole('button', { name: '应用', exact: true }).click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-11-27 — 2026-12-03')
  await page.getByRole('button', { name: '筛选入口', exact: true }).click()
  await frame.getByRole('button', { name: '选择日期范围', exact: true }).click()
  await frame.getByRole('button', { name: '昨天', exact: true }).click()
  await frame.getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-11-27 — 2026-12-03')
  await frame.getByRole('button', { name: '选择日期范围', exact: true }).click()
  await frame.getByRole('button', { name: '昨天', exact: true }).click()
  await frame.getByRole('button', { name: '应用', exact: true }).click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-02 — 2026-12-02')
})
test('空选区、禁用和必要错误仍可操作或读取', async ({ page }) => {
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  await page.getByRole('button', { name: '空数据', exact: true }).click()
  await expect(frame.getByRole('button', { name: '应用', exact: true })).toBeDisabled()
  await frame.getByRole('button', { name: '今天', exact: true }).click()
  await frame.getByRole('button', { name: '应用', exact: true }).click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-03 — 2026-12-03')
  await page.getByRole('button', { name: '禁用', exact: true }).click()
  await expect(frame.getByRole('button', { name: '今天', exact: true })).toBeDisabled()
  await expect(frame.getByRole('button', { name: '应用', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: '错误', exact: true }).click()
  await expect(frame.getByRole('alert')).toContainText('日期范围不可用')
})
test('弹窗显式关闭、Esc与空白关闭策略，焦点与按钮位置', async ({ page }) => {
  await page.goto('/#dialog')
  const trigger = page.getByRole('button', { name: '打开弹窗' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: '修改项目名称' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await page.mouse.click(12, 120)
  await expect(dialog).toBeVisible()
  const closeBox = await page.getByRole('button', { name: '关闭弹窗' }).boundingBox()
  const confirmBox = await dialog.getByRole('button', { name: '确认', exact: true }).boundingBox()
  const dialogBox = await dialog.boundingBox()
  expect(closeBox!.x).toBeGreaterThan(dialogBox!.x + dialogBox!.width / 2)
  expect(confirmBox!.y).toBeGreaterThan(closeBox!.y)
  expect(confirmBox!.x).toBeGreaterThan(dialogBox!.x + dialogBox!.width / 2)
  await page.getByRole('button', { name: '关闭弹窗' }).click()
  await expect(trigger).toBeFocused()
  await page.getByLabel('关闭策略').selectOption('escape')
  await trigger.click()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await page.getByLabel('关闭策略').selectOption('outside')
  await trigger.click()
  await page.mouse.click(12, 120)
  await expect(dialog).toBeHidden()
})
test('复制引用区分复用与参考，含可读路径和试验状态', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  await page.getByRole('button', { name: '复制给 AI' }).click()
  let copied = await page.evaluate(() => navigator.clipboard.readText())
  const expectedRoot = process.cwd().replace(/\\/g, '/')
  expect(copied).toContain('直接复用组件')
  expect(copied).toContain(`${expectedRoot}/packages/react/src/DateRangePicker.tsx`)
  expect(copied).toContain('试验中')
  expect(copied).toContain('v0.3.0-dev.0')
  await page.getByLabel('AI引用方式').selectOption('reference')
  await page.getByRole('button', { name: '复制给 AI' }).click()
  copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('参考视觉与交互')
  expect(copied).toContain('不要声称已复用 React 组件')
})
test('剪贴板被拒绝时仍可手动复制', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() =>
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: async () => {
        throw new Error('denied')
      },
    }),
  )
  await page.getByRole('button', { name: '复制给 AI' }).click()
  await expect(page.getByRole('dialog', { name: '复制组件引用' })).toBeVisible()
  await expect(page.getByLabel('组件引用内容')).toHaveValue(/DateRangePicker/)
})
test('外观调整持久化，浮层继承参数，重置恢复基础值', async ({ page }) => {
  await page.goto('/#tokens')
  await page.getByRole('button', { name: '强调色 #3368d8', exact: true }).click()
  await page.getByLabel('控件密度').selectOption('comfortable')
  await page.reload()
  await expect(page.getByLabel('强调色', { exact: true })).toHaveValue('#3368d8')
  await page.goto('/#dialog')
  await page.getByRole('button', { name: '打开弹窗' }).click()
  const accent = await page
    .getByRole('dialog')
    .evaluate((element) => getComputedStyle(element).getPropertyValue('--hui-accent').trim())
  expect(accent).toBe('#3368d8')
  await page.getByRole('button', { name: '关闭弹窗' }).click()
  await page.goto('/#tokens')
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await expect(page.getByLabel('强调色', { exact: true })).toHaveValue('#d83d28')
})
test('认可筛选不伪造已认可组件，操作栏保留错误校验', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '已认可', exact: true }).click()
  await expect(page.getByText('尚无已认可组件', { exact: true })).toBeVisible()
  await page.goto('/#action-bar')
  await page.getByRole('button', { name: '错误', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('结束时间须晚于开始时间')
  await expect(page.getByRole('button', { name: '确认范围' })).toBeDisabled()
  await page.getByLabel('结束秒数').fill('8')
  await page.getByRole('button', { name: '确认范围' }).click()
  await expect(page.getByRole('status')).toContainText('未调用视频服务')
})
test('桌面与手机内容无横向溢出，保留双月与单月及截图', async ({ page }) => {
  mkdirSync('.local/screenshots', { recursive: true })
  for (const width of [1440, 1040, 768, 390, 360, 320]) {
    await page.setViewportSize({ width, height: width > 760 ? 960 : 844 })
    await page.goto('/#date-range')
    const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
    await expect(frame.locator('.hui-cal-month')).toHaveCount(width > 1000 ? 2 : 1)
    expect(
      await frame.locator('html').evaluate((element) => element.scrollWidth > innerWidth),
      `案例${width}横向溢出`,
    ).toBe(false)
    const overflow = await page.evaluate(() => ({
      full: document.documentElement.scrollWidth,
      viewport: innerWidth,
    }))
    expect(overflow.full, `视口${width}横向溢出`).toBeLessThanOrEqual(overflow.viewport)
    if (width < 761)
      await expect
        .poll(async () => {
          const box = await page.locator('.sidebar').boundingBox()
          return box!.x + box!.width
        })
        .toBeLessThanOrEqual(0)
    if ([1440, 390].includes(width))
      await page.screenshot({
        path: `.local/screenshots/date-range-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  for (const id of [
    'panel',
    'dialog',
    'drawer',
    'button',
    'action-bar',
    'workbench',
    'tokens',
    'principles',
  ]) {
    await page.goto(`/#${id}`)
    await expect(page.locator('h1')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    expect(overflow, `${id}手机溢出`).toBe(false)
  }
})
test('完整选区之后点新日期会重新选取，键盘可以完成选择', async ({ page }) => {
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  const days = frame.locator('.hui-cal-day_button').filter({ visible: true })
  await days.first().click()
  await expect(frame.getByRole('button', { name: '应用', exact: true })).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(frame.getByRole('button', { name: '应用', exact: true })).toBeEnabled()
})
