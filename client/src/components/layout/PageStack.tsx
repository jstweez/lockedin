import { type ReactNode, useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router'
import { css, cx } from 'styled-system/css'
import { useSettings } from '../../lib/settings'
import { TabBar } from './TabBar'

// Milliseconds: the length of the animations below, plus a little so they always finish.
const SLIDE = 540

// The app's column: the whole screen on a phone, the middle of it on a computer.
// Pages slide inside it, and anything past its edges is cut off.
const stack = css({ position: 'relative', maxWidth: '430px', marginInline: 'auto', overflowX: 'clip' })
// Each page is a solid sheet the size of the column, so it covers the one under it.
const sheet = css({ minHeight: 'dvh', background: 'base' })
// Room for the tab bar.
const content = css({ paddingBottom: '108px' })
const current = css({ position: 'relative' })
// Keeps a page to the height of the screen while the other one moves.
const held = css({ height: 'dvh', overflow: 'hidden' })
const leavingPage = css({ position: 'absolute', top: 0, left: 0, right: 0 })
// The shadow falls on the page underneath, so you can see which one is on top.
const over = css({ zIndex: 8, boxShadow: '0 0 40px rgb(0 0 0 / .55)' })

const slideIn = css({ animation: 'pageIn .5s token(easings.sheet) backwards' })
const slideOut = css({ animation: 'pageOut .5s token(easings.sheet) forwards' })
const pushBack = css({ animation: 'pagePushBack .5s token(easings.sheet) forwards' })
const pullForward = css({ animation: 'pagePullForward .5s token(easings.sheet) backwards' })
// A page you go back to was there all along, so its parts don't rise in again.
const settled = css({ '--rise': 'none' })

type Page = { pathname: string; outlet: ReactNode }
type Shown = Page & {
  /** forward: it slid in over the last page. back: the last page slid off it. none: it just switched, like the tabs. */
  move: 'forward' | 'back' | 'none'
  /** The last page, until the slide is over, and how far down it was scrolled. */
  leaving?: Page & { scrolled: number }
}

/** How many pages deep into Settings you are: 1 for Settings, 2 for a page inside it, 0 anywhere else. */
function depth(pathname: string): number {
  const parts = pathname.split('/').filter(Boolean)
  return parts[0] === 'settings' ? parts.length : 0
}

/**
 * Shows the current page with the tab bar. Settings and every page inside it slide in from the right, over the
 * page before, which moves back a little and dims. Going back is the reverse. Other pages just switch.
 */
export function PageStack() {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const { ready } = useSettings()
  const [shown, setShown] = useState<Shown>({ pathname, outlet, move: 'none' })

  if (shown.pathname !== pathname) {
    const deeper = depth(pathname) - depth(shown.pathname)
    const slides = depth(pathname) > 0 || depth(shown.pathname) > 0
    setShown({
      pathname,
      outlet,
      move: !slides ? 'none' : deeper < 0 ? 'back' : 'forward',
      leaving: slides ? { pathname: shown.pathname, outlet: shown.outlet, scrolled: window.scrollY } : undefined,
    })
  }

  const { leaving, move } = shown

  // A page that slides starts at its top.
  useLayoutEffect(() => {
    if (leaving) window.scrollTo(0, 0)
  }, [leaving])

  // A timer rather than animationend, which never fires with reduced motion.
  useEffect(() => {
    if (!leaving) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => setShown((now) => ({ ...now, leaving: undefined })), reduced ? 0 : SLIDE)
    return () => clearTimeout(timer)
  }, [leaving])

  // Nothing yet, rather than amounts and times in the wrong units.
  if (!ready) return null

  const goingForward = leaving && move === 'forward'
  const goingBack = leaving && move === 'back'
  // The tab bar belongs to the page underneath, so it moves and dims with it.
  const underneath = goingForward ? leaving.pathname : pathname

  // Keyed by address, so the page being left keeps what was on it instead of starting over.
  return (
    <div className={stack}>
      {leaving && (
        <div
          key={leaving.pathname}
          className={cx(sheet, held, leavingPage, goingForward ? pushBack : cx(over, slideOut))}
          inert
        >
          <div className={content} style={{ marginTop: -leaving.scrolled }}>
            {leaving.outlet}
          </div>
        </div>
      )}
      <div
        key={pathname}
        className={cx(
          sheet,
          current,
          goingForward && cx(over, slideIn),
          goingBack && cx(held, pullForward),
          move === 'back' && settled,
        )}
      >
        <div className={content}>{outlet}</div>
      </div>
      <TabBar pathname={underneath} className={cx(goingForward && pushBack, goingBack && pullForward)} />
    </div>
  )
}
