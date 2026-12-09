import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseBatchTokens, mergeBatchTags } from '../packages/react/src/batch-tokens.ts'
import { formatMediaTime, MEDIA_PLAYBACK_SPEEDS } from '../packages/react/src/media-utils.ts'

test('批量标签解析支持多行与中英文逗号分号，并按大小写去重', () => {
  const parsed = parseBatchTokens(' @Alpha \n@beta, @ALPHA; 账号甲；账号乙，\n ')
  assert.deepEqual(parsed, ['@Alpha', '@beta', '账号甲', '账号乙'])
})

test('批量标签合并严格遵守上限并报告溢出数量', () => {
  const first = mergeBatchTags([], 'a\nb', 3)
  assert.equal(first.next.length, 2)
  assert.equal(first.overflow, 0)
  const second = mergeBatchTags(first.next, 'b\nc\nd\ne', 3)
  assert.equal(second.next.length, 3)
  assert.equal(second.overflow, 2)
  assert.deepEqual(
    second.next.map((t) => t.text),
    ['a', 'b', 'c'],
  )
})

test('视频时间格式化与倍速档位符合预期', () => {
  assert.equal(formatMediaTime(0), '00:00')
  assert.equal(formatMediaTime(65.9), '01:05')
  assert.equal(formatMediaTime(3661), '01:01:01')
  assert.equal(formatMediaTime(-5), '00:00')
  assert.deepEqual([...MEDIA_PLAYBACK_SPEEDS], [0.5, 1, 1.25, 1.5, 2])
})
