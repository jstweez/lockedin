import type { CSSProperties } from 'react'
import { css } from 'styled-system/css'
import { type HabitId, shownHabit } from '../../lib/habits'

type Size = 26 | 30 | 38 | 40 | 44 | 50 | 56 | 64 | 72 | 104

// Corner radius, label size and outline icon size for each icon size, from the board.
const SIZES: Record<Size, { radius: number; text: number; svg: number }> = {
  26: { radius: 8, text: 10, svg: 15 },
  30: { radius: 9, text: 11, svg: 17 },
  38: { radius: 11, text: 14, svg: 21 },
  40: { radius: 12, text: 15, svg: 22 },
  44: { radius: 13, text: 17, svg: 25 },
  50: { radius: 15, text: 19, svg: 28 },
  56: { radius: 17, text: 21, svg: 32 },
  64: { radius: 19, text: 24, svg: 36 },
  72: { radius: 22, text: 27, svg: 40 },
  104: { radius: 31, text: 40, svg: 58 },
}

const icon = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  color: 'white',
  // --habit is the habit's color, set on each icon below.
  background: 'linear-gradient(180deg, rgb(255 255 255 / .24), rgb(255 255 255 / 0) 55%), var(--habit)',
  boxShadow:
    'inset 0 1px 0 rgb(255 255 255 / .35), inset 0 -1px 0 rgb(0 0 0 / .15), 0 6px 14px -4px color-mix(in srgb, var(--habit) 53%, transparent)',
})

const label = css({ fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.2 })

/** A habit's colored square icon, like an app on a phone. */
export function AppIcon({ habit, size = 44 }: { habit: HabitId; size?: Size }) {
  // shownHabit, so Body weight shows kg if that's your unit.
  const { color, glyph } = shownHabit(habit)
  const s = SIZES[size]
  const style = { '--habit': color, width: size, height: size, borderRadius: s.radius } as CSSProperties

  return (
    <span className={icon} style={style} aria-hidden>
      {'text' in glyph ? (
        <span className={label} style={{ fontSize: glyph.compact ? Math.round(s.svg * 0.64) : s.text }}>
          {glyph.text}
        </span>
      ) : (
        <svg
          width={s.svg}
          height={s.svg}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {glyph.paths}
        </svg>
      )}
    </span>
  )
}
