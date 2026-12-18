import type { CSSProperties } from 'react'
import { css } from 'styled-system/css'
import { HABITS, type HabitId } from '../../lib/habits'
import { AppIcon } from '../ui/AppIcon'

// 24 days of six habits. 0 is a day off, 1 a light day, 2 a full one.
const ROWS: { habit: HabitId; days: string }[] = [
  { habit: 'code', days: '120201212122102210110201' },
  { habit: 'spanish', days: '221020010222011111001110' },
  { habit: 'chess', days: '010200202000010001001020' },
  { habit: 'reading', days: '000100202220211021000011' },
  { habit: 'gym', days: '000221100121100010020000' },
  { habit: 'run', days: '002022110221202001111200' },
]

const grid = css({ display: 'flex', flexDirection: 'column', gap: '14px' })
const row = css({ display: 'flex', alignItems: 'center', gap: '10px' })
const icon = css({ display: 'flex', animation: 'pop .4s token(easings.smooth) both' })
const days = css({ flex: 1, display: 'flex', gap: '3px' })
const day = css({
  flex: 1,
  aspectRatio: '1',
  borderRadius: '3px',
  animation: 'fillIn .35s cubic-bezier(.2, .8, .2, 1.3) both',
})

const FILL = [
  'rgb(255 255 255 / .06)',
  'color-mix(in srgb, var(--habit) 55%, transparent)',
  'var(--habit)',
]

// Rows appear top to bottom, and each row fills in left to right.
const ROW_STEP = 0.06
const DAY_STEP = 0.014

/** Six habits filling in square by square, at the top of the landing page. Starts after `start` seconds. */
export function HabitGrid({ start, className }: { start: number; className?: string }) {
  return (
    <div className={`${grid} ${className ?? ''}`} role="img" aria-label="Six habits filling in, each in its own color">
      {ROWS.map(({ habit, days: pattern }, r) => (
        <div key={habit} className={row} style={{ '--habit': HABITS[habit].color } as CSSProperties}>
          <span className={icon} style={{ animationDelay: `${(start + r * ROW_STEP).toFixed(2)}s` }}>
            <AppIcon habit={habit} size={26} />
          </span>
          <div className={days}>
            {[...pattern].map((level, c) => (
              <span
                key={c}
                className={day}
                style={{ background: FILL[Number(level)], animationDelay: `${(start + 0.08 + r * ROW_STEP + c * DAY_STEP).toFixed(2)}s` }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
