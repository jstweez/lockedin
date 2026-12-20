import type { ReactNode } from 'react'
import { css } from 'styled-system/css'

export type Stat = {
  label: string
  value: ReactNode
  /** Small icon before the value, such as the streak flame. */
  icon?: ReactNode
}

const row = css({ display: 'flex', gap: '16px' })

const item = css({
  minWidth: 0,
  paddingBlock: '2px',
  // A thin line between stats, but not before the first one.
  '& + &': { paddingLeft: '16px', borderLeft: '1px solid rgb(255 255 255 / .08)' },
})

const evenItem = css({ flex: 1 })
// Longer values get more room, instead of every column being the same width.
const fitItem = css({ flex: 'auto' })

const labelStyle = css({ color: 'subtle', fontSize: '12px', lineHeight: 1.2 })

const valueStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  marginTop: '4px',
  fontSize: '22px',
  fontWeight: 600,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
})

// Values are grayed out when there's nothing yet, such as on an empty day.
const dimValue = css({ color: '#6f727a' })

type StatRowProps = {
  stats: Stat[]
  /** Grays out every value. */
  dim?: boolean
  /** Sizes each column to its value, for long ones such as "583 pages". */
  fit?: boolean
  className?: string
}

/** A row of numbers side by side, such as Focus, Streak and Habits. */
export function StatRow({ stats, dim, fit, className }: StatRowProps) {
  return (
    <dl className={`${row} ${className ?? ''}`}>
      {stats.map((stat) => (
        <div key={stat.label} className={`${item} ${fit ? fitItem : evenItem}`}>
          <dt className={labelStyle}>{stat.label}</dt>
          <dd className={dim ? `${valueStyle} ${dimValue}` : valueStyle}>
            {stat.icon}
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
