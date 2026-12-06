import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { assertHugoPreview, projectRoot, projectVersion } from '../scripts/preview-identity.ts'

async function withServer(handler, run) {
  const server = createServer(handler)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    await run(`http://127.0.0.1:${server.address().port}`)
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
}
test('其他项目即使HTTP 200也不能当作Hugo UI预览', async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(200, { 'content-type': 'text/html' })
      response.end('<title>硬龙内容工作台</title>')
    },
    async (url) => {
      await assert.rejects(assertHugoPreview(url), /不是Hugo UI预览服务/)
    },
  )
})
test('同名服务的错误目录或旧版本也不能混用', async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(200, {
        'content-type': 'application/json',
        'x-hugo-ui-project': 'hugo-ui',
      })
      response.end(JSON.stringify({ project: 'hugo-ui', root: projectRoot, version: '0.0.0' }))
    },
    async (url) => {
      await assert.rejects(assertHugoPreview(url), /项目目录或版本不属于/)
    },
  )
})
test('当前项目目录和版本的身份回执可以通过', async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(200, {
        'content-type': 'application/json',
        'x-hugo-ui-project': 'hugo-ui',
      })
      response.end(
        JSON.stringify({ project: 'hugo-ui', root: projectRoot, version: projectVersion }),
      )
    },
    async (url) => {
      await assert.doesNotReject(assertHugoPreview(url))
    },
  )
})
