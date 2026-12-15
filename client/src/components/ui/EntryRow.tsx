import type { CSSProperties } from 'react'
import { css } from 'styled-system/css'
import { formatTime } from '../../lib/dates'
import { formatAmount, HABITS } from '../../lib/habits'
import type { Entry } from '../../lib/mockData'
import { AppIcon } from './AppIcon'

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  paddingBlock: '10px',
  borderBottom: '1px solid rgb(255 255 255 / .06)',
  animation: 'rise .6s token(easings.smooth) both',
})

const text = css({ flex: 1, minWidth: 0, lineHeight: 1.2 })
const title = css({ fontSize: '15px', fontWeight: 600 })
const amountStyle = css({ fontWeight: 500 })
const note = css({ marginTop: '2px', color: 'subtle', fontSize: '13px', truncate: true })
const time = css({ color: 'muted', fontSize: '12px', lineHeight: 1.2, whiteSpace: 'nowrap' })

type EntryRowProps = {
  entry: Entry
  /** Delays the rise-in animation, so a list comes in one row at a time. */
  style?: CSSProperties
}

/** One logged activity: habit icon, amount, note and time. */
export function EntryRow({ entry, style }: EntryRowProps) {
  const habit = HABITS[entry.habit]

  return (
    <li className={row} style={style}>
      <AppIcon habit={entry.habit} size={38} />
      <div className={text}>
        <p className={title}>
          {habit.name}{' '}
          <span className={amountStyle} style={{ color: habit.color }}>
            +{formatAmount(habit, entry.amount)}
          </span>
        </p>
        {entry.note && <p className={note}>{entry.note}</p>}
      </div>
      <time className={time} dateTime={entry.loggedAt.toISOString()}>
        {formatTime(entry.loggedAt)}
      </time>
    </li>
  )
}
