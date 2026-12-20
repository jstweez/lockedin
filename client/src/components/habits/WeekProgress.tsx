import { css, cva } from 'styled-system/css'
import type { WeekDay } from '../../lib/habitStats'
import { CheckIcon } from '../ui/icons'

const days = css({ display: 'flex', justifyContent: 'space-between' })
const day = css({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' })

const circle = cva({
  base: {
    width: '34px',
    height: '34px',
    borderRadius: '17px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    animation: 'pop .4s token(easings.smooth) backwards',
  },
  variants: {
    state: {
      // The habit's color, set inline, with a check.
      hit: { color: 'white' },
      // A past day without the target: a dash in a faint red ring.
      missed: { background: 'rgb(255 255 255 / .06)', color: 'faint', boxShadow: 'inset 0 0 0 1.5px rgb(229 72 77 / .6)' },
      // Today or a day still to come.
      open: { boxShadow: 'inset 0 0 0 1.5px rgb(255 255 255 / .14)' },
    },
  },
})

const letter = cva({
  base: { fontSize: '11px', fontWeight: 600, lineHeight: 1.2 },
  variants: { today: { true: { color: 'white' }, false: { color: 'muted' } } },
})

const track = css({ marginTop: '16px', height: '6px', borderRadius: '3px', background: 'rgb(255 255 255 / .07)', overflow: 'hidden' })
const fill = css({ display: 'block', height: '100%', borderRadius: '3px', transition: 'width .6s token(easings.smooth)' })

type WeekProgressProps = {
  week: WeekDay[]
  /** Days hit out of the target, for the bar under the days. */
  hit: number
  targetDays: number
  color: string
}

/** This week's days as circles, checked when the target was hit, with a bar for the week's progress. */
export function WeekProgress({ week, hit, targetDays, color }: WeekProgressProps) {
  return (
    <div>
      <div className={days}>
        {week.map((d, i) => (
          <div key={i} className={day}>
            <span
              className={circle({ state: d.state })}
              style={{ background: d.state === 'hit' ? color : undefined, animationDelay: `${0.1 + i * 0.04}s` }}
            >
              {d.state === 'hit' && <CheckIcon size={15} />}
              {d.state === 'missed' && '–'}
            </span>
            <span className={letter({ today: d.isToday })}>{d.letter}</span>
          </div>
        ))}
      </div>
      <div className={track}>
        <span className={fill} style={{ width: `${Math.min(1, hit / targetDays) * 100}%`, background: color }} />
      </div>
    </div>
  )
}
