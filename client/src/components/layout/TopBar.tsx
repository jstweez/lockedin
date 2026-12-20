import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { css } from 'styled-system/css'
import { useOpenMenu } from '../../lib/menu'
import { IconButton } from '../ui/IconButton'
import { ChevronLeftIcon, MenuIcon } from '../ui/icons'

type TopBarProps = {
  title: string
  /** Small line above the title, such as the date. */
  subtitle?: string
  /** Button for the right side, such as info. */
  action?: ReactNode
  /** For a page inside another, such as Units in Settings: a back button to that page instead of the menu. */
  backTo?: string
}

const bar = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  // Same space above as on the sides. Stays clear of the notch if the app ever draws under it.
  paddingTop: 'max(16px, env(safe-area-inset-top))',
  paddingInline: '16px',
  paddingBottom: '16px',
})

// Fixed height, so the bar is the same on every page with or without a subtitle.
const text = css({
  flex: 1,
  minWidth: 0,
  height: '48px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
})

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
  // truncate hides overflow, which cut off the tails of letters like g and y.
  // The padding gives them room, and the matching negative margin keeps the layout the same.
  paddingBottom: '6px',
  marginBottom: '-6px',
})

/** Menu button, title and one action on a single row, the same on every page. */
export function TopBar({ title, subtitle, action, backTo }: TopBarProps) {
  const openMenu = useOpenMenu()
  const navigate = useNavigate()
  return (
    <header className={bar}>
      {backTo ? (
        <IconButton label="Back" onClick={() => navigate(backTo)}>
          <ChevronLeftIcon size={18} />
        </IconButton>
      ) : (
        <IconButton label="Open menu" onClick={openMenu}>
          <MenuIcon />
        </IconButton>
      )}
      <div className={text}>
        {subtitle && <p className={subtitleStyle}>{subtitle}</p>}
        <h1 className={titleStyle}>{title}</h1>
      </div>
      {action}
    </header>
  )
}
