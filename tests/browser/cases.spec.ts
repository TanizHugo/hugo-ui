import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const preview = (page: Page) => page.frameLocator('iframe[title="日期案例独立预览"]')
async function radius(page: Page, value: number) {
  await page.getByLabel('案例面板圆角', { exact: true }).fill(String(value))
  await expect(preview(page).locator('.hui-date-case-card')).toHaveCSS(
    'border-radius',
    `${value}px`,
  )
}
test('案例与展示馆双向隔离，弹出浮层保持同一套字体与深色', async ({ page }) => {
  await page.goto('/#date-range')
  const frame = preview(page),
    hostTitle = page.locator('h1')
  const hostFont = await hostTitle.evaluate((el) => getComputedStyle(el).fontFamily)
  await page.getByRole('button', { name: '深色工具', exact: true }).click()
  await expect(frame.locator('.hui-date-case-card')).toHaveCSS(
    'background-color',
    'rgb(28, 36, 49)',
  )
  await expect(frame.locator('.hui-case-scope')).toHaveCSS('font-family', /Cascadia Code/)
  await expect(hostTitle).toHaveCSS('font-family', hostFont)
  const style = await page.addStyleTag({
    content:
      'body {--hui-accent:#00ff00;font-family:fantasy !important} button {border-radius:99px!important; background:lime!important}',
  })
  await expect(frame.locator('.hui-date-case-card')).toHaveCSS('border-radius', '10px')
  await expect(frame.locator('.hui-cal-range_start button').first()).toHaveCSS(
    'background-color',
    'rgb(130, 176, 255)',
  )
  await style.evaluate((el) => el.remove())
  await page.getByRole('button', { name: '筛选入口', exact: true }).click()
  // 浮层固定在子文档视口中；先把整个预览滚入父页面可见区。
  await page.locator('iframe[title="日期案例独立预览"]').scrollIntoViewIfNeeded()
  await frame.getByRole('button', { name: '选择日期范围', exact: true }).click()
  const popover = frame.locator('.hui-date-popover')
  await expect(popover).toHaveCSS('background-color', 'rgb(28, 36, 49)')
  await expect(popover).toHaveCSS('font-family', /Cascadia Code/)
  await expect(popover).toHaveCSS('border-radius', '10px')
  await frame.getByRole('button', { name: '取消', exact: true }).click()
  await expect(frame.getByRole('button', { name: '选择日期范围' })).toBeFocused()
})
test('单个案例微调可恢复，切换和刷新不改写其他案例', async ({ page }) => {
  await page.goto('/#date-range')
  await page.getByRole('button', { name: '圆角细致', exact: true }).click()
  await radius(page, 23)
  await page.getByLabel('案例字体', { exact: true }).selectOption('serif')
  await expect(preview(page).locator('.hui-case-scope')).toHaveCSS('font-family', /Georgia/)
  await page.getByRole('button', { name: '直角紧凑', exact: true }).click()
  await expect(preview(page).locator('.hui-date-case-card')).toHaveCSS('border-radius', '0px')
  await page.getByRole('button', { name: '圆角细致', exact: true }).click()
  await expect(page.getByLabel('案例面板圆角', { exact: true })).toHaveValue('23')
  await page.reload()
  await expect(page.getByLabel('案例字体', { exact: true })).toHaveValue('serif')
  await expect(preview(page).locator('.hui-date-case-card')).toHaveCSS('border-radius', '23px')
  await page.getByRole('button', { name: '还原当前案例' }).click()
  await expect(preview(page).locator('.hui-date-case-card')).toHaveCSS('border-radius', '18px')
  await expect(page.getByLabel('案例字体', { exact: true })).toHaveValue('humanist')
})
test('另存、导出、导入及复制AI使用同一份设计快照', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#date-range')
  await page.getByRole('button', { name: '圆角细致', exact: true }).click()
  await radius(page, 21)
  await page.getByLabel('案例快捷范围布局').selectOption('side')
  await page.getByRole('button', { name: '另存为案例', exact: true }).click()
  await page.getByLabel('案例名称', { exact: true }).fill('我的圆角日期')
  await page.getByRole('button', { name: '保存到本机' }).click()
  await expect(page.getByLabel('选择本机案例')).toContainText('我的圆角日期 · r2')
  const local = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('hugo-ui:case-library:v1')!),
  )
  expect(local).toHaveLength(1)
  expect(local[0].appearance.radius).toBe(21)
  expect(local[0].id).not.toBe('date-rounded')
  await page.getByRole('button', { name: '复制给 AI' }).click()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(JSON.parse(text.split('完整案例JSON：')[1].split('保留范围选择')[0].trim())).toEqual(
    local[0],
  )
  expect(text).toContain('本机浏览器保存的案例')
  await page.getByRole('tab', { name: '接入示例' }).click()
  await page.getByLabel('AI引用方式').selectOption('reference')
  await page.getByRole('button', { name: '复制给 AI' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('参考视觉与交互')
  await page.getByRole('tab', { name: '交互预览' }).click()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出', exact: true }).click()
  const download = await downloading
  const stream = await download.createReadStream()
  const chunks = []
  for await (const chunk of stream!) chunks.push(chunk)
  expect(JSON.parse(Buffer.concat(chunks).toString())).toEqual(local[0])
  await page.getByLabel('导入案例文件').setInputFiles({
    name: 'date.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(local[0])),
  })
  await expect(page.getByLabel('选择本机案例')).toContainText('我的圆角日期（导入1）')
  const imported = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('hugo-ui:case-library:v1')!),
  )
  expect(imported).toHaveLength(2)
  expect(imported[1].id).not.toBe(local[0].id)
  expect(imported[1].appearance).toEqual(local[0].appearance)
  await page.reload()
  await expect(page.getByLabel('案例面板圆角', { exact: true })).toHaveValue('21')
  await page.getByLabel('导入案例文件').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{broken'),
  })
  await expect(page.getByRole('alert')).toContainText('有效的JSON')
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('hugo-ui:case-library:v1')!).length),
  ).toBe(2)
})
test('保存被浏览器拒绝时不宣称成功且保留当前微调', async ({ page }) => {
  await page.goto('/#date-range')
  await radius(page, 15)
  await page.evaluate(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'hugo-ui:case-library:v1') throw new DOMException('Quota', 'QuotaExceededError')
      return set.call(this, key, value)
    }
  })
  await page.getByRole('button', { name: '另存为案例', exact: true }).click()
  await page.getByRole('button', { name: '保存到本机' }).click()
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('未允许保存')
  await page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.getByLabel('案例面板圆角', { exact: true })).toHaveValue('15')
  await expect(page.getByLabel('选择本机案例')).toHaveCount(0)
})
test('三个案例在桌面与手机保留功能和视觉边界', async ({ page }) => {
  mkdirSync('.local/screenshots', { recursive: true })
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width > 760 ? 960 : 844 })
    await page.goto('/#date-range')
    for (const name of ['直角紧凑', '圆角细致', '深色工具']) {
      await page.getByRole('button', { name, exact: true }).click()
      const frame = preview(page)
      await expect(frame.locator('.hui-date-case-card')).toBeVisible()
      await expect(frame.getByRole('button', { name: '应用', exact: true })).toBeEnabled()
      await expect(frame.getByRole('button', { name: '今天', exact: true })).toBeEnabled()
      const card = await frame.locator('.hui-date-case-card').boundingBox()
      const available = await page.locator('iframe[title="日期案例独立预览"]').boundingBox()
      expect(card!.width, `${width}/${name}`).toBeLessThanOrEqual(available!.width)
      expect(await frame.locator('html').evaluate((el) => el.scrollWidth > innerWidth)).toBe(false)
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
        false,
      )
      if (width !== 320)
        await page.screenshot({
          path: `.local/screenshots/case-${name}-${width}.png`,
          fullPage: true,
          animations: 'disabled',
        })
    }
  }
})
