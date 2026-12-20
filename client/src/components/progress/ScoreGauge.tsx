import { type CSSProperties, useId } from 'react'
import { css } from 'styled-system/css'
import { zoneFor, ZONES } from '../../lib/score'
import { LockIcon } from '../ui/icons'

const gauge = css({ position: 'relative', width: '100%' })
const picture = css({ display: 'block', width: '100%', overflow: 'visible' })
const tick = css({ fill: 'muted', fontSize: '10px' })
const sweep = css({ animation: 'sweep 1.4s token(easings.smooth) backwards' })
const knob = css({
  transformBox: 'fill-box',
  transformOrigin: 'center',
  animation: 'fillIn .45s 1.1s token(easings.smooth) backwards',
})

const middle = css({
  position: 'absolute',
  insetInline: 0,
  // Above the bottom of the picture, level with the ends of the arc.
  bottom: '19%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  whiteSpace: 'nowrap',
})
const number = css({
  fontFamily: 'serif',
  fontSize: '64px',
  fontWeight: 500,
  lineHeight: 1,
  letterSpacing: '-.02em',
  animation: 'pop .5s token(easings.smooth) backwards',
})
const zoneName = css({ marginTop: '4px', fontSize: '15px', fontWeight: 600, lineHeight: 1.2 })
const lock = css({
  width: '56px',
  height: '56px',
  borderRadius: '28px',
  background: 'rgb(255 255 255 / .08)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  animation: 'pop .5s token(easings.smooth) backwards',
})
const lockText = css({ marginTop: '8px', fontSize: '15px', fontWeight: 600, lineHeight: 1.2 })

// A half circle, drawn from 0 on the left to 1000 on the right.
const RADIUS = 118
const CENTER = { x: 140, y: 138 }
const ARC = `M ${CENTER.x - RADIUS} ${CENTER.y} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER.x + RADIUS} ${CENTER.y}`
const LENGTH = Math.PI * RADIUS
// Where each zone's color is strongest along the arc.
const STOPS = [0, 0.28, 0.5, 0.74, 1]

const CUT = 2.5

/** Dashes that cut the arc into equal parts, with none at its ends. */
function cuts(parts: number): string {
  const part = LENGTH / parts
  const dashes = [0, part - CUT / 2]
  for (let i = 1; i < parts; i++) dashes.push(CUT, i < parts - 1 ? part - CUT : LENGTH)
  return dashes.join(' ')
}

type ScoreGaugeProps = {
  /** From 0 to 1000, or null while it's locked. Leave it out while loading, for an empty gauge. */
  score?: number | null
  daysLogged: number
  daysToUnlock: number
}

/** The Lock-in score on a half circle, or how many days are left until it unlocks. */
export function ScoreGauge({ score, daysLogged, daysToUnlock }: ScoreGaugeProps) {
  const id = useId()
  const locked = score === null
  const parts = locked ? daysToUnlock : ZONES.length
  const filled = locked ? (daysLogged / daysToUnlock) * LENGTH : ((score ?? 0) / 1000) * LENGTH
  const angle = Math.PI * (1 - (score ?? 0) / 1000)
  const daysLeft = daysToUnlock - daysLogged

  let label = 'Lock-in score'
  if (locked) label = `Lock-in score locked, ${daysLogged} of ${daysToUnlock} days logged`
  else if (score !== undefined) label = `Lock-in score ${score} out of 1000, ${zoneFor(score).name}`

  const arc = { d: ARC, fill: 'none', strokeWidth: 16, strokeLinecap: 'round' } as const
  const drawn = { strokeDasharray: `${filled} ${LENGTH * 2}`, '--len': filled } as CSSProperties

  return (
    <div className={gauge}>
      <svg className={picture} viewBox="0 0 280 160" role="img" aria-label={label}>
        <defs>
          <linearGradient id={`${id}-zones`} x1="0" x2="1">
            {ZONES.map((zone, i) => (
              <stop key={zone.name} offset={STOPS[i]} stopColor={zone.color} />
            ))}
          </linearGradient>
          <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* The empty arc, cut into zones, or into days while it's locked. */}
        <path {...arc} stroke={`url(#${id}-zones)`} opacity={0.18} />
        <path
          d={ARC}
          fill="none"
          stroke="#1d1e21"
          strokeWidth={18}
          strokeDasharray={cuts(parts)}
        />

        {locked && daysLogged > 0 && <path {...arc} className={sweep} style={drawn} stroke="#ffffff" opacity={0.9} />}
        {typeof score === 'number' && (
          <>
            <path {...arc} className={sweep} style={drawn} stroke={`url(#${id}-zones)`} filter={`url(#${id}-glow)`} opacity={0.35} />
            <path {...arc} className={sweep} style={drawn} stroke={`url(#${id}-zones)`} />
            <circle
              className={knob}
              cx={CENTER.x + RADIUS * Math.cos(angle)}
              cy={CENTER.y - RADIUS * Math.sin(angle)}
              r={12}
              fill="#ffffff"
              stroke={zoneFor(score).color}
              strokeWidth={4}
            />
          </>
        )}

        <text className={tick} x={22} y={164} textAnchor="middle">
          0
        </text>
        <text className={tick} x={140} y={4} textAnchor="middle">
          500
        </text>
        <text className={tick} x={258} y={164} textAnchor="middle">
          1000
        </text>
      </svg>

      {typeof score === 'number' && (
        <div className={middle} aria-hidden>
          <span className={number}>{score}</span>
          <span className={zoneName} style={{ color: zoneFor(score).color }}>
            {zoneFor(score).name}
          </span>
        </div>
      )}
      {locked && (
        <div className={middle} aria-hidden>
          <span className={lock}>
            <LockIcon />
          </span>
          <span className={lockText}>
            Unlocks in {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
          </span>
        </div>
      )}
    </div>
  )
}
