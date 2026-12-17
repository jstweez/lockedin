import type { ReactNode } from 'react'
import { cva } from 'styled-system/css'

const header = cva({
  variants: {
    variant: {
      // Large serif title for a section of a page, such as "Logged today".
      serif: { fontFamily: 'serif', fontSize: '22px', fontWeight: 500, lineHeight: 1.36 },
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
  variant?: 'serif' | 'eyebrow'
  className?: string
}

export function SectionHeader({ children, variant, className }: SectionHeaderProps) {
  return <h2 className={`${header({ variant })} ${className ?? ''}`}>{children}</h2>
}
