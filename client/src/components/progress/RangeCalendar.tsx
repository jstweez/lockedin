import { css, cva } from 'styled-system/css'
import { addDays, startOfWeek, weekdayLetters } from '../../lib/dates'
import { ChevronLeftIcon, ChevronRightIcon } from '../ui/icons'

const head = css({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', paddingInline: '4px' })
const monthName = css({ fontFamily: 'serif', fontSize: '20px', fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap' })
const step = css({
  width: '36px',
  height: '36px',
  borderRadius: '18px',
  background: 'rgb(255 255 255 / .07)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s',
  _hover: { background: 'rgb(255 255 255 / .11)' },
  _active: { transform: 'scale(.92)' },
  _disabled: { color: 'faint', cursor: 'default', _hover: { background: 'rgb(255 255 255 / .07)' }, _active: { transform: 'none' } },
})

const grid = css({ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', rowGap: '4px', textAlign: 'center' })
const letter = css({ paddingBottom: '6px', color: 'muted', fontSize: '11px', fontWeight: 600 })
const slot = css({ position: 'relative', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' })
// The light band behind the days in the range, joining them up.
const band = css({ position: 'absolute', top: 0, bottom: 0, background: 'rgb(255 255 255 / .1)' })

const day = cva({
  base: {
    position: 'relative',
    width: '40px',
    height: '40px',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '15px',
    fontVariantNumeric: 'tabular-nums',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: 'transform .2s token(easings.smooth), background .2s, color .2s',
    _active: { transform: 'scale(.9)' },
    _disabled: { color: 'faint', cursor: 'default', _active: { transform: 'none' } },
  },
  variants: {
    end: {
      true: { background: 'white', color: '#15161a', fontWeight: 700 },
      false: { color: 'white', fontWeight: 500, _hover: { background: 'rgb(255 255 255 / .08)' } },
    },
  },
})

type RangeCalendarProps = {
  /** The first day of the month shown. */
  month: Date
  onMonth: (month: Date) => void
  from: Date
  /** Missing while only the first day is picked. */
  to?: Date
  onPick: (day: Date) => void
  /** Midnight today. Days after it can't be picked. */
  today: Date
}

/** A month of days to pick a range on. Days after today can't be picked. */
export function RangeCalendar({ month, onMonth, from, to, onPick, today }: RangeCalendarProps) {
  const last = to ?? from
  const isThisMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const first = startOfWeek(month)
  const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1)
  // Whole weeks, from the week the month starts in to the week it ends in.
  const count = Math.ceil((nextMonth.getTime() - first.getTime()) / 86_400_000 / 7) * 7
  const days = Array.from({ length: count }, (_, i) => addDays(first, i))

  return (
    <div>
      <div className={head}>
        <button
          type="button"
          className={step}
          aria-label="Previous month"
          onClick={() => onMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeftIcon />
        </button>
        <span className={monthName} aria-live="polite">
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </span>
        <button type="button" className={step} aria-label="Next month" disabled={isThisMonth} onClick={() => onMonth(nextMonth)}>
          <ChevronRightIcon />
        </button>
      </div>

      <div className={grid}>
        {weekdayLetters().map((name, i) => (
          <span key={i} className={letter} aria-hidden>
            {name}
          </span>
        ))}
        {days.map((date, i) => {
          if (date.getMonth() !== month.getMonth()) return <span key={i} />
          const time = date.getTime()
          const isFrom = time === from.getTime()
          const isTo = time === last.getTime()
          const inside = time >= from.getTime() && time <= last.getTime()
          const column = i % 7
          // The band runs from the middle of the first day to the middle of the last, rounded at each week's ends.
          const spread = to && inside && from.getTime() !== last.getTime()
          const lastOfMonth = addDays(nextMonth, -1).getTime() === time
          return (
            <span key={i} className={slot}>
              {spread && (
                <span
                  className={band}
                  style={{
                    left: isFrom ? '50%' : 0,
                    right: isTo ? '50%' : 0,
                    borderTopLeftRadius: column === 0 || date.getDate() === 1 ? 20 : 0,
                    borderBottomLeftRadius: column === 0 || date.getDate() === 1 ? 20 : 0,
                    borderTopRightRadius: column === 6 || lastOfMonth ? 20 : 0,
                    borderBottomRightRadius: column === 6 || lastOfMonth ? 20 : 0,
                  }}
                />
              )}
              <button
                type="button"
                className={day({ end: isFrom || isTo })}
                disabled={date > today}
                aria-pressed={inside}
                aria-label={date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                onClick={() => onPick(date)}
              >
                {date.getDate()}
              </button>
            </span>
          )
        })}
      </div>
    </div>
  )
}
