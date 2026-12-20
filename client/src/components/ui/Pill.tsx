import type { ReactNode } from 'react'
import { cva } from 'styled-system/css'

const pill = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    height: '30px',
    paddingInline: '12px',
    borderRadius: '15px',
    fontSize: '13px',
    whiteSpace: 'nowrap',
    animation: 'pop .4s token(easings.smooth) backwards',
  },
  variants: {
    tone: {
      solid: { background: 'white', color: '#15161a', fontWeight: 700 },
      quiet: { background: 'rgb(255 255 255 / .07)', color: 'soft', fontWeight: 600 },
    },
  },
})

/** A small rounded label with a fact in it, such as "Best 768". Solid for the one that matters most. */
export function Pill({ tone = 'quiet', children }: { tone?: 'solid' | 'quiet'; children: ReactNode }) {
  return <span className={pill({ tone })}>{children}</span>
}
