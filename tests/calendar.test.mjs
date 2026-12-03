import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  calendarDay,
  datePresets,
  isCalendarDay,
  shiftDay,
  shiftMonth,
  isRangeAllowed,
} from '../packages/react/src/calendar.ts'

test('日历日期按所选时区计算，不取宿主本地日', () => {
  const instant = new Date('2026-12-02T18:00:00Z')
  assert.equal(calendarDay(instant, 'Asia/Shanghai'), '2026-12-03')
  assert.equal(calendarDay(instant, 'America/New_York'), '2026-12-02')
})
test('快捷7/30天包含今天，昨天不含今天', () => {
  const ranges = datePresets('2026-12-03')
  assert.deepEqual(ranges.find((p) => p.label === '昨天').range, {
    from: '2026-12-02',
    to: '2026-12-02',
  })
  assert.deepEqual(ranges.find((p) => p.label === '过去7天').range, {
    from: '2026-11-27',
    to: '2026-12-03',
  })
  assert.deepEqual(ranges.find((p) => p.label === '过去30天').range, {
    from: '2026-11-04',
    to: '2026-12-03',
  })
})
test('跨年、闰年和月末滚动使用日历口径', () => {
  assert.equal(shiftDay('2026-12-31', 1), '2027-01-01')
  assert.equal(shiftDay('2024-03-01', -1), '2024-02-29')
  assert.equal(shiftMonth('2026-05-31', -3), '2026-02-28')
  assert.deepEqual(datePresets('2026-12-03').at(-1).range, { from: '2026-09-04', to: '2026-12-03' })
})
test('日期范围不接受溢出日历日期、倒序及越界', () => {
  assert.equal(isCalendarDay('2026-02-30'), false)
  assert.equal(isRangeAllowed({ from: '2026-12-03', to: '2026-12-02' }), false)
  assert.equal(isRangeAllowed({ from: '2026-12-01', to: '2026-12-03' }, '2026-12-02'), false)
  assert.equal(
    isRangeAllowed({ from: '2026-12-01', to: '2026-12-03' }, undefined, '2026-12-02'),
    false,
  )
  assert.equal(
    isRangeAllowed({ from: '2026-12-01', to: '2026-12-03' }, '2026-12-01', '2026-12-03'),
    true,
  )
})
