import type { CSSProperties } from 'react'
import { css } from 'styled-system/css'
import { formatTime } from '../../lib/dates'
import { formatAmount, HABITS } from '../../lib/habits'
import type { Entry } from '../../lib/entries'
import { AppIcon } from './AppIcon'

const item = css({ animation: 'rise .6s token(easings.smooth) both' })

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
  paddingBlock: '10px',
  borderBottom: '1px solid rgb(255 255 255 / .06)',
  // Lines go between rows only, so the last one in the list has none.
  'li:last-child > &': { borderBottom: 'none' },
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

type EntryRowProps = {
  entry: Entry
  /** Delays the rise-in animation, so a list comes in one row at a time. */
  style?: CSSProperties
  /** Opens the entry to edit it. */
  onClick: () => void
}

/** One logged activity: habit icon, amount, note and time. Tap it to edit. */
export function EntryRow({ entry, style, onClick }: EntryRowProps) {
  const habit = HABITS[entry.habit]

  return (
    <li className={item} style={style}>
      <button type="button" className={row} onClick={onClick}>
        <AppIcon habit={entry.habit} size={38} />
        <span className={text}>
          <span className={title}>
            {habit.name}{' '}
            <span className={amountStyle} style={{ color: habit.color }}>
              +{formatAmount(habit, entry.amount)}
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
