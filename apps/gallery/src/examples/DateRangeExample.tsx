import { DateRangePicker, type CalendarRange } from '@hugo-ui/react'
import { useState } from 'react'

export function DateRangeExample() {
  const [range, setRange] = useState<CalendarRange>()
  return <DateRangePicker value={range} onChange={setRange} timeZone="Asia/Shanghai" />
}
