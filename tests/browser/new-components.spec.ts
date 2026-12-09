import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('GroupedSelect 顶层 Portal 弹出不被毛玻璃容器裁切，支持分组切换与明暗同步', async ({
  page,
}) => {
  mkdirSync('.local/screenshots', { recursive: true })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/#grouped-select')

  const trigger = page.getByRole('button', { name: '深色参数栏模型选择' })
  await expect(trigger).toContainText('Engine 2.5 Flash')
  await trigger.click()

  const listbox = page.getByRole('listbox', { name: '深色参数栏模型选择' })
  await expect(listbox).toBeVisible()
  await expect(listbox.getByText('常用', { exact: true })).toBeVisible()
  await expect(listbox.getByText('¥2.8起/条', { exact: true })).toBeVisible()

  await page.screenshot({
    path: '.local/screenshots/grouped-select-1440.png',
    fullPage: true,
    animations: 'disabled',
  })

  await listbox.getByRole('option', { name: /Engine 2\.5 封顶版/ }).click()
  await expect(listbox).toHaveCount(0)
  await expect(trigger).toContainText('Engine 2.5 封顶版')
  await expect(page.getByRole('button', { name: '浅色表单模型选择' })).toContainText(
    'Engine 2.5 封顶版',
  )
})

test('BatchTagInput 支持多行录入、命中绿/未命中红、清空不伤已勾选及失效项一键移除', async ({
  page,
}) => {
  mkdirSync('.local/screenshots', { recursive: true })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/#batch-tag-input')

  await page.getByRole('button', { name: '填入示例多行' }).click()
  await expect(page.getByText('已输入 4/100 个账号')).toBeVisible()

  await page.getByRole('button', { name: '应用勾选' }).click()
  await expect(page.locator('.hui-batch-chip[data-status="matched"]')).toHaveCount(3)
  await expect(page.locator('.hui-batch-chip[data-status="unmatched"]')).toHaveCount(1)
  await expect(page.getByText('@missing_demo').last()).toBeVisible()
  await expect(page.getByText('已选 3 项')).toBeVisible()

  await page.screenshot({
    path: '.local/screenshots/batch-tag-input-1440.png',
    fullPage: true,
    animations: 'disabled',
  })

  await page.getByRole('button', { name: '全部清除' }).click()
  await expect(page.getByText('已输入 0/100 个账号')).toBeVisible()
  await expect(page.getByText('已选 3 项')).toBeVisible()

  await page.getByRole('button', { name: '含失效项', exact: true }).click()
  await expect(page.getByText('授权已失效，已置顶标红')).toBeVisible()
  await expect(page.getByRole('button', { name: '保存设置' })).toBeDisabled()
  await page.getByRole('button', { name: '一键移除失效项' }).click()
  await expect(page.getByRole('button', { name: '保存设置' })).toBeEnabled()
})

test('MediaPlayerCard 居中起播、按住拖动不误播、单播互斥与双击无缝全屏灯箱', async ({ page }) => {
  mkdirSync('.local/screenshots', { recursive: true })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/#media-player')

  const firstCard = page.locator('.hui-media-card').first()
  const secondCard = page.locator('.hui-media-card').nth(1)
  await expect(firstCard).toBeVisible()
  await expect(secondCard).toBeVisible()

  // Press & drag on centered play button -> moves card without starting playback
  const centerBtn = firstCard.getByRole('button', { name: '播放 9:16 竖屏演示片段' })
  const box = (await centerBtn.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 22, box.y + box.height / 2 + 10, { steps: 4 })
  await page.mouse.up()
  await expect(firstCard).toHaveAttribute('data-playing', 'false')

  await page.screenshot({
    path: '.local/screenshots/media-player-1440.png',
    fullPage: true,
    animations: 'disabled',
  })

  // Click play on card 1, then card 2 -> card 1 auto-pauses
  await centerBtn.click()
  await expect(firstCard).toHaveAttribute('data-playing', 'true')
  await secondCard.getByRole('button', { name: '播放 16:9 横屏演示片段' }).click()
  await expect(secondCard).toHaveAttribute('data-playing', 'true')
  await expect(firstCard).toHaveAttribute('data-playing', 'false')

  // Open fullscreen lightbox via expand button -> controls + speed cycle + close
  await secondCard.getByRole('button', { name: '全屏预览 16:9 横屏演示片段' }).click()
  const lightbox = page.getByRole('dialog', { name: '16:9 横屏演示片段' })
  await expect(lightbox).toBeVisible()
  await expect(secondCard).toHaveAttribute('data-playing', 'false')

  await page.screenshot({
    path: '.local/screenshots/media-lightbox-1440.png',
    fullPage: true,
    animations: 'disabled',
  })

  await lightbox.getByRole('button', { name: '播放倍速 1x' }).click()
  await expect(lightbox.getByRole('button', { name: '播放倍速 1.25x' })).toBeVisible()
  await lightbox.getByRole('button', { name: '关闭全屏灯箱' }).click()
  await expect(lightbox).toHaveCount(0)
})

test('三个新组件在手机 390px 视口无横向溢出', async ({ page }) => {
  mkdirSync('.local/screenshots', { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  for (const id of ['grouped-select', 'batch-tag-input', 'media-player']) {
    await page.goto(`/#${id}`)
    await expect(page.locator('h1')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
    expect(overflow, `${id}手机横向溢出`).toBe(false)
    await page.screenshot({
      path: `.local/screenshots/${id}-390.png`,
      fullPage: true,
      animations: 'disabled',
    })
  }
})
