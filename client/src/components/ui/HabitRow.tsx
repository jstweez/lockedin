import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { css, cx } from 'styled-system/css'
import { type HabitId, shownHabit } from '../../lib/habits'
import { AppIcon } from './AppIcon'
import { ChevronRightIcon } from './icons'
import { pressable, rise } from './motion'
import { StreakPill } from './StreakPill'

// A line between rows, but not above the first. It's on the list item, so it stays still when the row is pressed.
const item = css({ paddingTop: '18px', paddingBottom: '20px', '& + &': { borderTop: '1px solid rgb(255 255 255 / .06)' } })
const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
})
const text = css({ flex: 1, minWidth: 0 })
const nameStyle = css({ display: 'block', fontSize: '16px', fontWeight: 600, lineHeight: 1.25, whiteSpace: 'nowrap' })
const detailStyle = css({ display: 'block', marginTop: '2px', color: 'subtle', fontSize: '13px', lineHeight: 1.3, truncate: true })
const below = css({ marginTop: '12px' })
const chevron = css({ display: 'flex', color: 'faint' })

type HabitRowProps = {
  habit: HabitId
  /** Under the name, such as "91h 15m · 18 min/day". */
  detail: string
  /** Shows a streak pill when given. */
  streak?: number
  to: string
  /** Under the row, such as the habit's year. */
  children?: ReactNode
  style?: CSSProperties
}

/** A habit in a list: icon, name, a line about it and its streak. Tap it for the habit's page. Put rows in a <ul>. */
export function HabitRow({ habit, detail, streak, to, children, style }: HabitRowProps) {
  return (
    <li className={cx(rise, item)} style={style}>
      <Link to={to} className={`${row} ${pressable}`}>
        <AppIcon habit={habit} size={40} />
        <span className={text}>
          <span className={nameStyle}>{shownHabit(habit).name}</span>
          <span className={detailStyle}>{detail}</span>
        </span>
        {streak !== undefined && <StreakPill days={streak} />}
        <span className={chevron}>
          <ChevronRightIcon />
        </span>
      </Link>
      {children && <div className={below}>{children}</div>}
    </li>
  )
}
