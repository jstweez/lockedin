import type { ReactNode } from 'react'
import { css } from 'styled-system/css'
import { IconButton } from '../ui/IconButton'
import { MenuIcon } from '../ui/icons'

type TopBarProps = {
  title: string
  /** Small line above the title, such as the date. */
  subtitle?: string
  /** Button for the right side, such as info. */
  action?: ReactNode
}

const bar = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  // Same space above as on the sides. Stays clear of the notch if the app ever draws under it.
  paddingTop: 'max(16px, env(safe-area-inset-top))',
  paddingInline: '16px',
  paddingBottom: '16px',
  animation: 'rise .6s token(easings.smooth) both',
})

const text = css({ flex: 1, minWidth: 0 })

const subtitleStyle = css({
  color: 'muted',
  fontSize: '12px',
  fontWeight: 500,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
})

const titleStyle = css({
  fontFamily: 'serif',
  fontSize: '30px',
  fontWeight: 500,
  lineHeight: 1.1,
  letterSpacing: '-.01em',
  truncate: true,
})

/** Menu button, title and one action on a single row, the same on every page. */
export function TopBar({ title, subtitle, action }: TopBarProps) {
  return (
    <header className={bar}>
      <IconButton label="Open menu">
        <MenuIcon />
      </IconButton>
      <div className={text}>
        {subtitle && <p className={subtitleStyle}>{subtitle}</p>}
        <h1 className={titleStyle}>{title}</h1>
      </div>
      {action}
    </header>
  )
}
