import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('双月年月导航保持相邻，切换不提交选区', async ({ page }) => {
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  const captions = frame.locator('.hui-cal-caption_label')
  await expect(captions).toHaveText(['十二月2026', '一月2027'])
  await frame.getByRole('button', { name: '左侧日历上一年', exact: true }).click()
  await expect(captions).toHaveText(['十二月2025', '一月2026'])
  await frame.getByRole('button', { name: '右侧日历下一年', exact: true }).click()
  await expect(captions).toHaveText(['十二月2026', '一月2027'])
  await frame.getByRole('button', { name: '右侧日历下个月', exact: true }).click()
  await expect(captions).toHaveText(['一月2027', '二月2027'])
  await frame.getByRole('button', { name: '左侧日历上个月', exact: true }).click()
  await expect(captions).toHaveText(['十二月2026', '一月2027'])
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-01 — 2026-12-03')
  await expect(frame.locator('[data-day="2027-01-01"] button')).toBeDisabled()
})

test('自动应用须选完两端，快捷范围一次应用，浮层选完关闭', async ({ page }) => {
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  await page.getByLabel('日期应用方式').selectOption('immediate')
  await expect(frame.getByRole('button', { name: '应用', exact: true })).toHaveCount(0)
  await frame.locator('[data-day="2026-12-01"] button').click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-01 — 2026-12-03')
  await frame.locator('[data-day="2026-12-02"] button').click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-01 — 2026-12-02')
  await frame.getByRole('button', { name: '昨天', exact: true }).click()
  await expect(page.locator('.applied-value output')).toHaveText('2026-12-02 — 2026-12-02')
  await page.getByRole('button', { name: '筛选入口', exact: true }).click()
  const trigger = frame.getByRole('button', { name: '选择日期范围', exact: true })
  await trigger.click()
  await frame.getByRole('button', { name: '今天', exact: true }).click()
  await expect(frame.getByRole('region', { name: '日期范围面板' })).toHaveCount(0)
  await expect(trigger).toContainText('今天')
  await expect(trigger).toContainText('GMT+8')
})

test('日期交互选择与开发来源写入AI引用，切换预览状态保留案例参数', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#date-range')
  const frame = page.frameLocator('iframe[title="日期案例独立预览"]')
  await page.getByLabel('日期应用方式').selectOption('immediate')
  await page.getByRole('button', { name: '复制给 AI' }).click()
  let text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain('"applyMode": "immediate"')
  expect(text).toContain('本机开发版本')
  expect(text).not.toContain('git tag v0.3.0-dev.0')
  await page.getByRole('button', { name: '空数据', exact: true }).click()
  await page.getByRole('button', { name: '复制给 AI' }).click()
  text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain('"applyMode": "immediate"')
})

test('面板编辑、取消、重置、确认与返回保留示例状态', async ({ page }) => {
  await page.goto('/#panel')
  const panel = page.getByRole('region', { name: '项目设置', exact: true })
  const name = page.getByLabel('项目名称', { exact: true })
  const confirm = panel.getByRole('button', { name: '确认', exact: true })
  await expect(confirm).toBeDisabled()
  await name.fill('我的设计系统')
  await expect(panel.getByRole('status')).toHaveText('有未保存的修改')
  await confirm.click()
  await expect(panel.getByRole('status')).toHaveText('示例已保存')
  await name.fill('未保存的名字')
  await panel.getByRole('button', { name: '取消', exact: true }).click()
  await expect(name).toHaveValue('我的设计系统')
  await name.fill('返回后的草稿')
  await page.getByRole('button', { name: '返回上一层' }).click()
  await expect(panel).toHaveCount(0)
  await page.getByRole('button', { name: '打开内容面板' }).click()
  await expect(name).toHaveValue('返回后的草稿')
  await page.getByRole('button', { name: '重置面板设置' }).click()
  await expect(name).toHaveValue('我的设计系统')
  await expect(page.getByRole('button', { name: '关闭弹窗' })).toHaveCount(0)
})

test('面板空数据可添加、错误可纠正、加载不允许提交', async ({ page }) => {
  await page.goto('/#panel')
  await page.getByRole('button', { name: '空数据', exact: true }).click()
  await page.getByRole('button', { name: '添加示例内容' }).click()
  await expect(page.getByLabel('项目名称', { exact: true })).toHaveValue('我的组件库')
  await page.getByRole('button', { name: '错误', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('请输入项目名称')
  await expect(page.getByRole('button', { name: '确认', exact: true })).toBeDisabled()
  await page.getByLabel('项目名称', { exact: true }).fill('可保存的名称')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '确认', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: '加载中', exact: true }).click()
  await expect(page.getByRole('region', { name: '项目设置', exact: true })).toHaveAttribute(
    'aria-busy',
    'true',
  )
  await expect(page.getByRole('button', { name: '返回上一层' })).toBeDisabled()
  await expect(page.getByRole('button', { name: '确认', exact: true })).toBeDisabled()
})

test('面板主体独立滚动，返回在左上、确认在右下，手机与桌面截图', async ({ page }) => {
  mkdirSync('.local/screenshots', { recursive: true })
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width > 760 ? 960 : 844 })
    await page.goto('/#panel')
    await page.reload()
    await page.getByLabel('项目名称', { exact: true }).fill('我的设计系统')
    const panel = page.getByRole('region', { name: '项目设置', exact: true })
    await panel.getByRole('heading', { name: '项目设置' }).click()
    await panel.locator('.hui-panel-body').evaluate((element) => {
      element.scrollTop = 0
    })
    const region = await panel.boundingBox()
    const back = await page.getByRole('button', { name: '返回上一层' }).boundingBox()
    const confirm = await panel.getByRole('button', { name: '确认', exact: true }).boundingBox()
    expect(back!.x).toBeLessThan(region!.x + region!.width / 2)
    expect(confirm!.x + confirm!.width).toBeGreaterThan(region!.x + region!.width * 0.7)
    expect(confirm!.y).toBeGreaterThan(region!.y + region!.height * 0.8)
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
    if (width !== 320)
      await page.screenshot({
        path: `.local/screenshots/panel-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      })
    await panel.locator('.hui-panel-body').evaluate((element) => {
      const long = document.createElement('div')
      long.style.height = '1600px'
      element.append(long)
      element.scrollTop = 900
    })
    const moved = await panel.getByRole('button', { name: '确认', exact: true }).boundingBox()
    expect(moved!.y).toBe(confirm!.y)
  }
})
