import type { CSSProperties } from 'react'
import { css } from 'styled-system/css'
import type { HeatCell } from '../../lib/habitStats'

const grid = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(26, minmax(0, 1fr))',
  gridTemplateRows: 'repeat(7, auto)',
  // Down each week, then across to the next.
  gridAutoFlow: 'column',
  gap: '3px',
})

const cell = css({ aspectRatio: '1', borderRadius: '3px', animation: 'fillIn .4s token(easings.smooth) backwards' })

const months = css({ display: 'flex', justifyContent: 'space-between', marginTop: '8px', color: 'muted', fontSize: '11px' })

// How strongly each level shows the habit's color.
const STRENGTH = [0, 0.3, 0.6, 1]

type HabitHeatmapProps = {
  cells: HeatCell[]
  /** Month names along the bottom, oldest first. */
  monthLabels: string[]
  /** The habit's color. */
  color: string
  /** Read out by screen readers, such as "Programming, last 6 months". */
  label: string
}

/** 26 weeks of squares in the habit's color, stronger on days closer to the target. */
export function HabitHeatmap({ cells, monthLabels, color, label }: HabitHeatmapProps) {
  return (
    <div>
      <div className={grid} role="img" aria-label={label}>
        {cells.map((day, i) => {
          let style: CSSProperties
          if (day.isFuture) style = { background: 'transparent', boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .08)' }
          else if (day.level === 0) style = { background: 'rgb(255 255 255 / .055)' }
          else style = { background: `color-mix(in srgb, ${color} ${STRENGTH[day.level] * 100}%, transparent)` }
          if (day.isToday) style.boxShadow = 'inset 0 0 0 1.5px #ffffff'
          // Fills in one week at a time, left to right.
          style.animationDelay = `${Math.floor(i / 7) * 0.015}s`
          return <span key={i} className={cell} style={style} />
        })}
      </div>
      <div className={months} aria-hidden>
        {monthLabels.map((month) => (
          <span key={month}>{month}</span>
        ))}
      </div>
    </div>
  )
}
