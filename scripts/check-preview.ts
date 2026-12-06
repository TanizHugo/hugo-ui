import { assertHugoPreview, previewUrl } from './preview-identity.ts'

try {
  const url = process.argv[2] ?? previewUrl
  await assertHugoPreview(url)
  console.log(`已核对Hugo UI项目目录、版本和服务身份：${url}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
