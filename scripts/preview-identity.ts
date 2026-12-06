import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

export const previewConfig = JSON.parse(
  readFileSync(new URL('../config/preview.json', import.meta.url), 'utf8'),
) as {
  project: string
  host: string
  devPort: number
  previewPort: number
  identityPath: string
}
export const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
export const projectVersion = (
  JSON.parse(readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8')) as {
    version: string
  }
).version
export const previewUrl = `http://${previewConfig.host}:${previewConfig.devPort}`

/** 身份检查用于区分本机项目，不将HTTP 200或标题相似当作正确服务。 */
export async function assertHugoPreview(baseUrl = previewUrl): Promise<void> {
  const response = await fetch(new URL(previewConfig.identityPath, baseUrl), {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok || response.headers.get('x-hugo-ui-project') !== previewConfig.project) {
    throw new Error(`${baseUrl} 不是Hugo UI预览服务；请检查端口占用，不要复用其他项目页面。`)
  }
  const identity = (await response.json()) as { project?: string; root?: string; version?: string }
  if (
    identity.project !== previewConfig.project ||
    !identity.root ||
    resolve(identity.root) !== projectRoot ||
    identity.version !== projectVersion
  ) {
    throw new Error(`${baseUrl} 的项目目录或版本不属于当前Hugo UI工作区。`)
  }
}
