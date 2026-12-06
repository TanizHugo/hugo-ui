import { test, expect } from '@playwright/test'
import { previewConfig } from '../../scripts/preview-identity'

test('实际预览入口属于Hugo UI且页面不是工作台', async ({ page, request }) => {
  const identity = await request.get(previewConfig.identityPath)
  expect(identity.headers()['x-hugo-ui-project']).toBe('hugo-ui')
  await page.goto('/#date-range')
  await expect(page).toHaveTitle('Hugo UI · 个人组件库')
  await expect(page.getByRole('heading', { name: '时间范围选择', exact: true })).toBeVisible()
  await expect(page.getByText('独立文档预览', { exact: true })).toBeVisible()
  await expect(page.getByText('工作台暂时无法连接', { exact: true })).toHaveCount(0)
})
