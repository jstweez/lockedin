import type { CSSProperties, ReactNode } from 'react'
import { cva } from 'styled-system/css'

const header = cva({
  variants: {
    variant: {
      // Large serif title for a section of a page, such as "Logged today".
      serif: { fontFamily: 'serif', fontSize: '22px', fontWeight: 500, lineHeight: 1.36 },
      // The big serif title of a section on the landing page, such as "Don't break the chain."
      display: { fontFamily: 'serif', fontSize: '30px', fontWeight: 500, lineHeight: 1.1, letterSpacing: '-.015em' },
      // Small gray label above a group of controls, such as "Amount". Written in sentence case, never all caps.
      eyebrow: {
        color: 'muted',
        fontSize: '13px',
        fontWeight: 600,
        lineHeight: 1.2,
      },
    },
  },
  defaultVariants: { variant: 'serif' },
})

type SectionHeaderProps = {
  children: ReactNode
  variant?: 'serif' | 'display' | 'eyebrow'
  style?: CSSProperties
  className?: string
}

export function SectionHeader({ children, variant, className, style }: SectionHeaderProps) {
  return (
    <h2 className={`${header({ variant })} ${className ?? ''}`} style={style}>
      {children}
    </h2>
  )
}
