import { css, cva } from 'styled-system/css'

const chart = css({ display: 'flex', gap: '6px', height: '150px', alignItems: 'flex-end' })
const column = css({
  flex: 1,
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: '6px',
})
const value = cva({
  base: { fontSize: '10px', fontWeight: 600, lineHeight: 1.2 },
  variants: { current: { true: { color: 'white' }, false: { color: 'muted' } } },
})
const bar = css({ width: '100%', maxWidth: '16px', borderRadius: '5px', animation: 'pop .4s token(easings.smooth) backwards' })
const month = css({ color: 'muted', fontSize: '10px', lineHeight: 1.2 })

const LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
// The tallest bar, leaving room above it for its number and below for the month.
const TALLEST = 100

type MonthBarsProps = {
  /** One number a month, January first. */
  values: number[]
  /** How a number is written above its bar, such as "16". */
  format: (value: number) => string
  /** This month, from 0, drawn in full color. */
  currentMonth: number
  color: string
}

/** A bar for each month of the year, with this month in the habit's full color. */
export function MonthBars({ values, format, currentMonth, color }: MonthBarsProps) {
  const highest = Math.max(...values, 0)
  return (
    <div className={chart}>
      {values.map((amount, i) => {
        const current = i === currentMonth
        const height = highest > 0 ? Math.max(amount > 0 ? 4 : 0, Math.round((amount / highest) * TALLEST)) : 0
        return (
          <div key={i} className={column}>
            {amount > 0 && <span className={value({ current })}>{format(amount)}</span>}
            <span
              className={bar}
              style={{
                height,
                background: current ? color : `color-mix(in srgb, ${color} 45%, transparent)`,
                animationDelay: `${i * 0.04}s`,
              }}
            />
            <span className={month}>{LETTERS[i]}</span>
          </div>
        )
      })}
    </div>
  )
}
