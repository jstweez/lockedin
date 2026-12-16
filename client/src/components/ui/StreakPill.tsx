import { css, cva } from 'styled-system/css'
import { FlameIcon } from './icons'
import { StreakFlame } from './StreakFlame'

const pill = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    height: '28px',
    paddingInline: '10px',
    borderRadius: '14px',
    fontSize: '12px',
    fontWeight: 700,
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
  },
  variants: {
    active: {
      true: { background: 'rgb(242 140 40 / .16)', color: '#f7a24a' },
      false: { background: 'rgb(255 255 255 / .05)', color: 'muted' },
    },
  },
})

const flame = css({ display: 'flex', color: 'notice' })

/** Small badge with a flame and the streak length, or "No streak". */
export function StreakPill({ days, className }: { days: number; className?: string }) {
  return (
    <span className={`${pill({ active: days > 0 })} ${className ?? ''}`}>
      {days > 0 ? (
        <StreakFlame size={14} />
      ) : (
        <span className={flame}>
          <FlameIcon size={14} />
        </span>
      )}
      {days > 0 ? `${days} ${days === 1 ? 'day' : 'days'}` : 'No streak'}
    </span>
  )
}
