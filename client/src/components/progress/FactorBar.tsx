import { css } from 'styled-system/css'
import { zoneFor } from '../../lib/score'

const item = css({ paddingBlock: '12px', borderTop: '1px solid rgb(255 255 255 / .06)' })
const line = css({ display: 'flex', alignItems: 'baseline', gap: '10px', whiteSpace: 'nowrap' })
const nameStyle = css({ flex: 1, fontSize: '15px' })
const impactStyle = css({ color: 'muted', fontSize: '11px', fontWeight: 600 })
const valueStyle = css({ minWidth: '60px', textAlign: 'right', fontSize: '16px', fontWeight: 600 })
const track = css({ marginTop: '7px', height: '4px', borderRadius: '2px', background: 'rgb(255 255 255 / .07)', overflow: 'hidden' })
const fill = css({
  display: 'block',
  height: '100%',
  borderRadius: '2px',
  transition: 'width .9s token(easings.smooth), background .4s',
})

type FactorBarProps = {
  name: string
  /** How much it moves the score, such as "High impact". */
  impact: string
  /** Such as "86%" or "4 of 5". */
  value: string
  /** From 0 to 1. Colored like the score's zones. */
  amount: number
}

/** One thing your score is made of, with a bar for how well it's going. Put them in a <ul>. */
export function FactorBar({ name, impact, value, amount }: FactorBarProps) {
  return (
    <li className={item}>
      <div className={line}>
        <span className={nameStyle}>{name}</span>
        <span className={impactStyle}>{impact}</span>
        <span className={valueStyle}>{value}</span>
      </div>
      <div className={track}>
        <span className={fill} style={{ width: `${amount * 100}%`, background: zoneFor(amount * 1000).color }} />
      </div>
    </li>
  )
}
