import { css, cva } from 'styled-system/css'
import { type LockInScore, type Part, zoneFor, ZONES } from '../../lib/score'
import { rise } from '../ui/motion'
import { Pill } from '../ui/Pill'
import { SectionHeader } from '../ui/SectionHeader'
import { FactorBar } from './FactorBar'
import { ScoreGauge } from './ScoreGauge'

const top = css({ marginTop: '36px', marginInline: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' })
// Keeps its height while the pills aren't there yet.
const pills = css({ marginTop: '16px', minHeight: '30px', display: 'flex', gap: '8px' })
const legend = css({ marginTop: '18px', display: 'flex', gap: 'min(12px, 2.6vw)', whiteSpace: 'nowrap' })
const zone = cva({
  base: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', lineHeight: 1.2 },
  variants: { current: { true: { color: 'white', fontWeight: 700 }, false: { color: 'muted', fontWeight: 500 } } },
})
const zoneDot = css({ width: '7px', height: '7px', borderRadius: '4px' })
const factors = css({ marginTop: '34px', marginInline: '24px', animationDelay: '.06s' })
const factorsTitle = css({ marginBottom: '6px' })

type ScoreSectionProps = {
  result: LockInScore
  /** Shows everything empty, in its place. */
  loading: boolean
}

/** The top of Progress: your Lock-in score, how it's moving, and what builds it. */
export function ScoreSection({ result, loading }: ScoreSectionProps) {
  const { score, change, best, consistency, streaks, targets, daysLogged, daysToUnlock } = result
  const locked = score === null

  // The days logged so far stand in for consistency until there's a score.
  const days = { done: daysLogged, of: daysToUnlock }
  const list = [
    {
      name: 'Consistency',
      impact: 'High impact',
      value: locked ? partText(days) : `${Math.round(consistency * 100)}%`,
      amount: locked ? share(days) : consistency,
    },
    { name: 'Active streaks', impact: 'High impact', value: partText(streaks), amount: share(streaks) },
    { name: 'Weekly targets', impact: 'Medium', value: partText(targets), amount: share(targets) },
  ]

  return (
    <>
      <section className={`${rise} ${top}`}>
        <ScoreGauge score={loading ? undefined : score} daysLogged={daysLogged} daysToUnlock={daysToUnlock} />
        <div className={pills}>
          {!loading && locked && (
            <Pill tone="solid">
              {daysLogged} of {daysToUnlock} days logged
            </Pill>
          )}
          {!loading && change !== null && <Pill tone="solid">{changeText(change)}</Pill>}
          {!loading && best !== null && <Pill>Best {best}</Pill>}
        </div>
        <div className={legend} aria-hidden>
          {ZONES.map(({ name, color }) => (
            <span key={name} className={zone({ current: !loading && !locked && zoneFor(score).name === name })}>
              <span className={zoneDot} style={{ background: color }} />
              {name}
            </span>
          ))}
        </div>
      </section>

      <section className={`${rise} ${factors}`}>
        <SectionHeader className={factorsTitle}>What builds your score</SectionHeader>
        <ul>
          {list.map((factor) => (
            <FactorBar key={factor.name} {...factor} value={loading ? '\u00a0' : factor.value} amount={loading ? 0 : factor.amount} />
          ))}
        </ul>
      </section>
    </>
  )
}

/** "4 of 5", or a dash when there's nothing to count yet. */
function partText({ done, of }: Part): string {
  return of ? `${done} of ${of}` : '—'
}

function share({ done, of }: Part): number {
  return of ? done / of : 0
}

function changeText(change: number): string {
  if (change === 0) return 'Same as last week'
  return `${change > 0 ? '▲' : '▼'} ${Math.abs(change)} this week`
}
