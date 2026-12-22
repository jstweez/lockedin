import type { CSSProperties } from 'react'
import { css, cva } from 'styled-system/css'
import type { Heatmap } from '../../lib/habitStats'

const grid = cva({
  base: { display: 'grid' },
  variants: {
    // Down each week, then across to the next.
    flow: {
      weeks: { gridTemplateRows: 'repeat(7, auto)', gridAutoFlow: 'column' },
      // A few weeks would make huge squares, so they go across instead, one week to a row, like a calendar.
      calendar: { gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' },
    },
    size: {
      dense: { gap: '2px' },
      small: { gap: '3px' },
      medium: { gap: '4px' },
      large: { gap: '6px' },
    },
  },
})

const cell = cva({
  base: { aspectRatio: '1', animation: 'fillIn .4s token(easings.smooth) backwards' },
  variants: {
    size: {
      // A year is there from the start, and its days fade to their color once they've loaded.
      dense: { borderRadius: '2px', animation: 'none', transition: 'background .4s ease-out' },
      small: { borderRadius: '3px' },
      medium: { borderRadius: '4px' },
      large: { borderRadius: '7px' },
    },
  },
})

/** Fewer weeks get bigger squares, so the graph always fills its width. */
function sizeFor(weeks: number) {
  if (weeks > 26) return 'dense'
  if (weeks > 13) return 'small'
  if (weeks > 6) return 'medium'
  return 'large'
}

// Each month's name sits under the week it starts in.
const months = css({ position: 'relative', height: '14px', marginTop: '8px', color: 'muted', fontSize: '11px', lineHeight: '14px' })
const monthName = css({ position: 'absolute', top: 0, whiteSpace: 'nowrap' })

// How strongly each level shows the habit's color.
const STRENGTH = [0, 0.3, 0.6, 1]

type HabitHeatmapProps = {
  /** From heatmap(), for however many weeks. */
  map: Heatmap
  /** The habit's color. */
  color: string
  /** Read out by screen readers, such as "Programming, last 6 months". */
  label: string
}

/** Weeks of squares in the habit's color, stronger on days closer to the target. Smaller squares for more weeks. */
export function HabitHeatmap({ map, color, label }: HabitHeatmapProps) {
  const size = sizeFor(map.weeks)
  const dense = size === 'dense'
  const calendar = map.weeks <= 6
  return (
    <div>
      <div
        className={grid({ size, flow: calendar ? 'calendar' : 'weeks' })}
        style={calendar ? undefined : { gridTemplateColumns: `repeat(${map.weeks}, minmax(0, 1fr))` }}
        role="img"
        aria-label={label}
      >
        {map.cells.map((day, i) => {
          let style: CSSProperties
          if (day.isOutside) style = { background: 'transparent', boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .08)' }
          else if (day.level === 0) style = { background: 'rgb(255 255 255 / .055)' }
          else style = { background: `color-mix(in srgb, ${color} ${STRENGTH[day.level] * 100}%, transparent)` }
          if (day.isToday) style.boxShadow = `inset 0 0 0 ${dense ? 1 : 1.5}px #ffffff`
          // Fills in one week at a time, left to right.
          const delay = `${Math.floor(i / 7) * (dense ? 0.008 : 0.015)}s`
          if (dense) style.transitionDelay = delay
          else style.animationDelay = delay
          return <span key={i} className={cell({ size })} style={style} />
        })}
      </div>
      {!calendar && (
        <div className={months} aria-hidden>
          {map.months.map(({ name, column }) => (
            <span key={column} className={monthName} style={{ left: `${(column / map.weeks) * 100}%` }}>
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
