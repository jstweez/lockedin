import type { CSSProperties } from 'react'
import { css, cx } from 'styled-system/css'
import { formatShortDuration, formatTime, formatWhen } from '../../lib/dates'
import { formatSaved, isTimed, shownHabit } from '../../lib/habits'
import type { Entry } from '../../lib/entries'
import { AppIcon } from './AppIcon'
import { ChevronRightIcon } from './icons'
import { rise } from './motion'

// The line is on the list item, not the button in it, so it stays still when the row is pressed.
const item = css({
  borderBottom: '1px solid rgb(255 255 255 / .06)',
  // Lines go between rows only, so the last one in the list has none.
  _last: { borderBottom: 'none' },
})

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
  paddingBlock: '10px',
  textAlign: 'left',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(1.25)' },
  _active: { transform: 'scale(.98)' },
})

// Spans, not divs and paragraphs, because they sit inside a button.
const text = css({ display: 'block', flex: 1, minWidth: 0, lineHeight: 1.2 })
const title = css({ display: 'block', fontSize: '15px', fontWeight: 600 })
const amountStyle = css({ fontWeight: 500 })
const note = css({ display: 'block', marginTop: '2px', color: 'subtle', fontSize: '13px', truncate: true })
const time = css({ color: 'muted', fontSize: '12px', lineHeight: 1.2, whiteSpace: 'nowrap' })
const when = css({ color: 'muted', fontWeight: 500 })
const sideAmount = css({ fontSize: '15px', fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' })
const chevron = css({ display: 'flex', color: 'faint' })

type EntryRowProps = {
  entry: Entry
  /** Delays the rise-in animation, so a list comes in one row at a time. */
  style?: CSSProperties
  /** Opens the entry to edit it. */
  onClick: () => void
  /**
   * today: the habit's icon, name and amount, and the time, for Today.
   * history: the day and time, and the amount on the right, for one habit's page.
   */
  variant?: 'today' | 'history'
}

/** One logged activity: habit icon, amount, note and time. Tap it to edit. */
export function EntryRow({ entry, style, onClick, variant = 'today' }: EntryRowProps) {
  const habit = shownHabit(entry.habit)

  if (variant === 'history') {
    const [day, clock] = splitWhen(entry.loggedAt)
    return (
      <li className={cx(rise, item)} style={style}>
        <button type="button" className={row} onClick={onClick}>
          <span className={text}>
            <span className={title}>
              {day} <span className={when}>· {clock}</span>
            </span>
            {entry.note && <span className={note}>{entry.note}</span>}
          </span>
          <span className={sideAmount} style={{ color: habit.color }}>
            {isTimed(habit) ? formatShortDuration(entry.amount) : formatSaved(entry.habit, entry.amount)}
          </span>
          <span className={chevron}>
            <ChevronRightIcon />
          </span>
        </button>
      </li>
    )
  }

  return (
    <li className={cx(rise, item)} style={style}>
      <button type="button" className={row} onClick={onClick}>
        <AppIcon habit={entry.habit} size={38} />
        <span className={text}>
          <span className={title}>
            {habit.name}{' '}
            <span className={amountStyle} style={{ color: habit.color }}>
              +{formatSaved(entry.habit, entry.amount)}
            </span>
          </span>
          {entry.note && <span className={note}>{entry.note}</span>}
        </span>
        <time className={time} dateTime={entry.loggedAt.toISOString()}>
          {formatTime(entry.loggedAt)}
        </time>
      </button>
    </li>
  )
}

/** "Today, 11:42 PM" as "Today" and "11:42 PM". */
function splitWhen(date: Date): [string, string] {
  const clock = formatTime(date)
  return [formatWhen(date).slice(0, -(clock.length + 2)), clock]
}
