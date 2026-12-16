import { css } from 'styled-system/css'

const wrap = css({
  position: 'relative',
  display: 'inline-flex',
  flexShrink: 0,
  color: 'notice',
  // A soft warm glow around the flame.
  filter: 'drop-shadow(0 0 5px rgb(242 180 90 / .45))',
})

// The flame sways and stretches from its base, like a candle.
const outer = css({
  display: 'block',
  // The base of the flame, so it sways from the bottom and the core stays seated in it.
  transformOrigin: '50% 75%',
  animation: 'flicker 1.9s ease-in-out infinite',
})

// The bright middle flickers on its own beat, so the two never line up.
const core = css({
  position: 'absolute',
  inset: 0,
  transformOrigin: '50% 75%',
  animation: 'flickerCore 1.3s ease-in-out infinite',
})

type StreakFlameProps = {
  /** Width and height in pixels. */
  size?: number
}

/** The streak flame, always gently flickering. */
export function StreakFlame({ size = 20 }: StreakFlameProps) {
  return (
    <span className={wrap} aria-hidden>
      <svg className={outer} width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6 .3 2 1.2 3 2.5 3-1-3 0-6 0-8z" />
      </svg>
      <svg className={core} width={size} height={size} viewBox="0 0 24 24" fill="#ffe3a8">
        {/* Sits inside the bottom of the outer flame, its base just above the outer one's. */}
        <path d="M12 9.6c.7 2 3 3 3 5.1a3 3 0 0 1-6 0c0-1.6.9-2.5 1.6-3.4.2 1 .7 1.5 1.4 1.5-.4-1.4 0-2.4 0-3.2z" />
      </svg>
    </span>
  )
}
