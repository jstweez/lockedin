import { NavLink } from 'react-router'
import { css, cx } from 'styled-system/css'
import { PAGES } from './pages'

// The app's column at the size of the screen, so the bar stays inside it when it moves with a page.
const frame = css({
  position: 'fixed',
  inset: 0,
  zIndex: 5,
  maxWidth: '430px',
  marginInline: 'auto',
  overflow: 'hidden',
  pointerEvents: 'none',
})

const bar = css({
  layerStyle: 'glass',
  position: 'absolute',
  left: '40px',
  right: '40px',
  bottom: '22px',
  pointerEvents: 'auto',
  display: 'flex',
  alignItems: 'center',
  height: '66px',
  maxWidth: '350px',
  marginInline: 'auto',
  paddingInline: '6px',
  borderRadius: '33px',
})

const track = css({
  position: 'absolute',
  left: '6px',
  // One of three equal tabs, inside the 6px padding on each side.
  width: 'calc((100% - 12px) / 3)',
  height: '52px',
  transition: 'transform .5s token(easings.smooth)',
})

const highlight = css({
  position: 'relative',
  height: '100%',
  borderRadius: '26px',
  overflow: 'hidden',
  background: 'rgb(255 255 255 / .12)',
  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .16)',
  animation: 'glide .55s ease-out',
  // A streak of light crosses the glass once per move.
  _after: {
    content: '""',
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(100deg, transparent 30%, rgb(255 255 255 / .28) 50%, transparent 70%)',
    animation: 'sheen .9s ease-out both',
  },
})

const tab = css({
  position: 'relative',
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
  height: '52px',
  color: 'muted',
  fontSize: '10px',
  fontWeight: 500,
  lineHeight: 1.2,
  WebkitTapHighlightColor: 'transparent',
  WebkitTouchCallout: 'none',
  userSelect: 'none',
  transition: 'transform .35s token(easings.spring), color .3s',
  // The other tabs light up a little under the mouse.
  '&:not([aria-current=page])': { _hover: { color: 'soft' } },
  // Only the sliding highlight ever shows; a pressed tab just swells a little.
  _active: { transform: 'scale(1.08)' },
  // NavLink sets aria-current="page" on the tab for the page you're on.
  _currentPage: {
    color: 'white',
    fontWeight: 600,
  },
})

type TabBarProps = {
  /** The page it sits on. */
  pathname: string
  className?: string
}

/** The main pages, at the bottom of the screen. Hidden on other pages, such as Settings. */
export function TabBar({ pathname, className }: TabBarProps) {
  const current = PAGES.findIndex((item) => pathname.startsWith(item.to))
  if (current < 0) return null

  return (
    <div className={frame}>
      <nav className={cx(bar, className)}>
        <div className={track} style={{ transform: `translateX(${current * 100}%)` }}>
          {/* A new key replays the glass animation each time the tab changes. */}
          <div key={current} className={highlight} />
        </div>
        {PAGES.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={tab}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
