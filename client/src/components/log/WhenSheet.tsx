import { useRef, useState } from 'react'
import { css } from 'styled-system/css'
import { addDays, daysAgo, formatWhen, startOfDay } from '../../lib/dates'
import { ChipGroup } from '../ui/ChipGroup'
import { SectionHeader } from '../ui/SectionHeader'
import { Sheet } from '../ui/Sheet'
import { SheetBar } from '../ui/SheetBar'
import type { SheetControls } from '../ui/sheetContext'
import { type ClockTime, ClockWheel } from '../ui/TimeWheel'
import { divider } from './sheetStyles'

const DAYS_SHOWN = 7 // today and the six days before it

const QUICK_DAYS = [
  { value: 0, label: 'Today' },
  { value: 1, label: 'Yesterday' },
  { value: 2, label: '2 days ago' },
]

const label = css({
  marginTop: '22px',
  marginInline: '24px',
  fontFamily: 'serif',
  fontSize: '24px',
  fontWeight: 500,
  lineHeight: 1.36,
  whiteSpace: 'nowrap',
})

const quick = css({ marginTop: '16px', marginInline: '24px' })
const dayHeading = css({ marginTop: '24px', marginInline: '24px', marginBottom: '10px', paddingTop: '18px' })
const timeHeading = css({ marginTop: '24px', marginInline: '24px', marginBottom: '4px', paddingTop: '18px' })

const dayGrid = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: '4px',
  marginInline: '20px',
})

const day = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  height: '62px',
  borderRadius: '18px',
  color: 'soft',
  lineHeight: 1.2,
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(1.15)' },
  _active: { transform: 'scale(.95)' },
  _pressed: { background: 'white', color: '#15161a' },
})

const weekday = css({ color: 'muted', fontSize: '11px', fontWeight: 600, '[aria-pressed=true] > &': { color: '#15161a' } })
const date = css({ fontSize: '18px', fontWeight: 700 })

const wheel = css({ marginInline: '24px' })
const pastNote = css({
  animation: 'rise .35s token(easings.smooth) backwards',
  marginTop: '4px', marginInline: '24px', color: 'caution', fontSize: '13px', lineHeight: 1.5 })

function toClock(when: Date): ClockTime {
  const hours = when.getHours()
  return { hour: hours % 12 || 12, minute: when.getMinutes(), pm: hours >= 12 }
}

/** The picked day and time as a date, never later than right now. */
function toDate(ago: number, time: ClockTime): Date {
  const when = addDays(startOfDay(new Date()), -ago)
  when.setHours((time.hour % 12) + (time.pm ? 12 : 0), time.minute)
  const now = new Date()
  return when > now ? now : when
}

type WhenSheetProps = {
  value: Date
  onDone: (when: Date) => void
  onClose: () => void
}

/** Picks the day and time something happened, over the sheet that opened it. */
export function WhenSheet({ value, onDone, onClose }: WhenSheetProps) {
  const sheetRef = useRef<SheetControls>(null)
  const [ago, setAgo] = useState(() => Math.min(DAYS_SHOWN - 1, daysAgo(value)))
  const [time, setTime] = useState(() => toClock(value))
  const [changed, setChanged] = useState(false)
  const [today] = useState(() => startOfDay(new Date()))

  // Until something is changed, keep the exact time it started with.
  const picked = changed ? toDate(ago, time) : value

  function pickDay(daysBack: number) {
    setAgo(daysBack)
    setChanged(true)
  }

  function pickTime(next: ClockTime) {
    setTime(next)
    setChanged(true)
  }

  function done() {
    onDone(picked)
    sheetRef.current?.close()
  }

  return (
    <Sheet
      ref={sheetRef}
      label="When"
      top={118}
      bottomSpace={28}
      onClose={onClose}
      header={<SheetBar title="When" actionLabel="Done" onAction={done} />}
    >
      <p className={label}>{formatWhen(picked)}</p>
      <ChipGroup look="soft" className={quick} options={QUICK_DAYS} selected={ago} onSelect={pickDay} />

      <SectionHeader variant="eyebrow" className={`${divider} ${dayHeading}`}>
        Day
      </SectionHeader>
      <div className={dayGrid}>
        {Array.from({ length: DAYS_SHOWN }, (_, i) => {
          const daysBack = DAYS_SHOWN - 1 - i
          const shown = addDays(today, -daysBack)
          return (
            <button
              key={daysBack}
              type="button"
              aria-pressed={daysBack === ago}
              aria-label={shown.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              className={day}
              onClick={() => pickDay(daysBack)}
            >
              <span className={weekday}>{shown.toLocaleDateString('en-US', { weekday: 'short' })}</span>
              <span className={date}>{shown.getDate()}</span>
            </button>
          )
        })}
      </div>

      <SectionHeader variant="eyebrow" className={`${divider} ${timeHeading}`}>
        Time
      </SectionHeader>
      <ClockWheel className={wheel} time={time} onChange={pickTime} />
      {ago > 0 && <p className={pastNote}>Logging a past day fills it in on your streak and heatmap.</p>}
    </Sheet>
  )
}
