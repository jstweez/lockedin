import { useRef, useState } from 'react'
import { css } from 'styled-system/css'
import { startOfDay } from '../../lib/dates'
import { daysBetween, type ResolvedRange, rangePresets } from '../../lib/dateRange'
import { ChipGroup } from '../ui/ChipGroup'
import { Sheet } from '../ui/Sheet'
import { SheetBar } from '../ui/SheetBar'
import type { SheetControls } from '../ui/sheetContext'
import { RangeCalendar } from './RangeCalendar'

const presets = css({ marginTop: '22px' })
const ends = css({ display: 'flex', marginTop: '18px', marginInline: '24px' })
const end = css({ flex: 1, minWidth: 0, '& + &': { paddingLeft: '16px', borderLeft: '1px solid rgb(255 255 255 / .08)' } })
const endLabel = css({ color: 'subtle', fontSize: '12px', lineHeight: 1.2 })
const endDate = css({ marginTop: '4px', fontSize: '18px', fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' })
const calendar = css({ marginTop: '24px', marginInline: '20px', paddingTop: '18px', borderTop: '1px solid rgb(255 255 255 / .07)' })
const count = css({ marginTop: '16px', marginInline: '24px', color: 'muted', fontSize: '13px' })

const longDate = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

type DateRangeSheetProps = {
  /** The range shown now, to start from. */
  current: ResolvedRange
  onApply: (from: Date, to: Date) => void
  onClose: () => void
}

/** Pick any span of days: a ready-made one, or a first and last day on the calendar. */
export function DateRangeSheet({ current, onApply, onClose }: DateRangeSheetProps) {
  const sheetRef = useRef<SheetControls>(null)
  const [from, setFrom] = useState(current.from)
  const [to, setTo] = useState<Date | undefined>(current.to)
  const [month, setMonth] = useState(() => new Date(current.to.getFullYear(), current.to.getMonth(), 1))
  const [today] = useState(() => startOfDay(new Date()))
  const [presetList] = useState(() => rangePresets(today))
  const last = to ?? from

  const picked = presetList.find((preset) => to && preset.from.getTime() === from.getTime() && preset.to.getTime() === to.getTime())

  function choose(label: string) {
    const preset = presetList.find((item) => item.label === label)
    if (!preset) return
    setFrom(preset.from)
    setTo(preset.to)
    setMonth(new Date(preset.to.getFullYear(), preset.to.getMonth(), 1))
  }

  // The first tap picks the first day, the next the last. A tap before the first day swaps them.
  function pick(day: Date) {
    if (to) {
      setFrom(day)
      setTo(undefined)
    } else if (day < from) {
      setTo(from)
      setFrom(day)
    } else {
      setTo(day)
    }
  }

  function apply() {
    onApply(from, last)
    sheetRef.current?.close()
  }

  const days = daysBetween(from, last)

  return (
    <Sheet
      ref={sheetRef}
      label="Date range"
      top={96}
      bottomSpace={28}
      header={<SheetBar title="Date range" actionLabel="Apply" onAction={apply} />}
      onClose={onClose}
    >
      <ChipGroup
        look="scroll"
        className={presets}
        options={presetList.map(({ label }) => ({ value: label, label }))}
        selected={picked?.label}
        onSelect={choose}
      />
      <div className={ends}>
        <div className={end}>
          <p className={endLabel}>From</p>
          <p className={endDate}>{longDate(from)}</p>
        </div>
        <div className={end}>
          <p className={endLabel}>To</p>
          <p className={endDate}>{to ? longDate(to) : 'Pick a day'}</p>
        </div>
      </div>
      <div className={calendar}>
        <RangeCalendar month={month} onMonth={setMonth} from={from} to={to} onPick={pick} today={today} />
      </div>
      <p className={count}>
        {days} {days === 1 ? 'day' : 'days'} selected
      </p>
    </Sheet>
  )
}
