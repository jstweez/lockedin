import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useNavigate } from 'react-router'
import { css, cx } from 'styled-system/css'
import { useOpenLog } from '../../lib/log'
import { useUser } from '../../lib/user'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { PlusIcon, SettingsIcon } from '../ui/icons'
import { Wordmark } from '../ui/Logo'
import { pressable } from '../ui/motion'
import { useLockScroll } from '../ui/useLockScroll'
import { MORE_PAGES, PAGES } from './pages'

const SLIDE_OUT = 200 // milliseconds. Leaving is a little quicker than coming in.
// Far enough that its shadow is gone too, so nothing pops in or out. The same as _starting below.
const OFF_SCREEN = 'translateX(calc(-100% - 60px))'
const CLOSE_DISTANCE = 80 // Swiping the sidebar left this far closes it.

// On a computer, a tap anywhere beside the app's column closes the sidebar too.
const outside = css({ position: 'fixed', inset: 0, zIndex: 20 })

// The app's column: the whole screen on a phone, the middle of it on a computer. The sidebar stays inside it.
const frame = css({
  position: 'fixed',
  inset: 0,
  zIndex: 20,
  maxWidth: '430px',
  marginInline: 'auto',
  overflow: 'hidden',
})

const backdrop = css({
  position: 'absolute',
  inset: 0,
  background: 'rgb(8 9 11 / .45)',
  transition: 'opacity .2s ease-out',
  _starting: { opacity: 0 },
})

const panel = css({
  position: 'absolute',
  top: 0,
  bottom: 0,
  left: 0,
  width: '310px',
  maxWidth: 'calc(100% - 48px)',
  display: 'flex',
  flexDirection: 'column',
  overflowY: 'auto',
  paddingTop: 'max(16px, env(safe-area-inset-top))',
  paddingInline: '12px',
  // The same space under the footer as above it, or the home bar's, whichever is more.
  paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
  borderRightRadius: '28px',
  background: '#232428',
  boxShadow: 'inset -1px 0 0 rgb(255 255 255 / .06), 12px 0 40px rgb(0 0 0 / .45)',
  outline: 'none',
  // Up and down still scrolls on a phone. Sideways is the swipe to close.
  touchAction: 'pan-y',
  userSelect: 'none',
  // Slides in from off screen. A transition rather than an animation, so closing it halfway in
  // turns it around from where it is.
  transition: 'transform .28s token(easings.sheet)',
  _starting: { transform: 'translateX(calc(-100% - 60px))' },
  willChange: 'transform',
})

const logo = css({ height: '44px', flexShrink: 0, display: 'flex', alignItems: 'center', paddingInline: '10px' })
const logButton = css({ marginTop: '18px' })

const nav = css({ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '2px' })
const navLink = css({
  height: '46px',
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  paddingInline: '12px',
  borderRadius: '14px',
  color: 'soft',
  fontSize: '16px',
  fontWeight: 500,
  whiteSpace: 'nowrap',
  '& svg': { color: 'muted' },
  _hover: { background: 'rgb(255 255 255 / .05)' },
  // NavLink sets aria-current="page" on the link for the page you're on.
  _currentPage: {
    background: 'rgb(255 255 255 / .08)',
    color: 'white',
    fontWeight: 600,
    '& svg': { color: 'white' },
  },
})

const footer = css({
  marginTop: 'auto',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  paddingTop: '14px',
  paddingLeft: '10px',
  borderTop: '1px solid rgb(255 255 255 / .07)',
})
const person = css({ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px' })
const personText = css({ flex: 1, minWidth: 0 })
const personName = css({ display: 'block', fontSize: '15px', fontWeight: 600, lineHeight: 1.3, truncate: true })
const personHandle = css({ display: 'block', color: 'muted', fontSize: '13px', lineHeight: 1.3, truncate: true })

/** The menu that slides in from the left. Close it with a tap outside, a swipe left or Escape. */
export function Sidebar({ onClose }: { onClose: () => void }) {
  const user = useUser()
  const openLog = useOpenLog()
  const navigate = useNavigate()
  const [closing, setClosing] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const isClosing = useRef(false)
  const dragged = useRef(false)
  const panelRef = useRef<HTMLElement>(null)

  useLockScroll()

  // Move focus into the sidebar, and back to the menu button once it's gone.
  useEffect(() => {
    const before = document.activeElement
    panelRef.current?.focus()
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true })
    }
  }, [])

  // Slides away, then tells the layout it's gone. Links run this too, so the new page shows underneath.
  function close() {
    if (isClosing.current) return
    isClosing.current = true
    setClosing(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(onClose, reduced ? 0 : SLIDE_OUT)
  }

  function startDrag(event: PointerEvent) {
    const startX = event.clientX
    let distance = 0
    dragged.current = false

    function move(moved: globalThis.PointerEvent) {
      distance = startX - moved.clientX
      // A few pixels of wobble is still a tap, not a swipe.
      if (!dragged.current && distance > 8) {
        dragged.current = true
        setDragging(true)
      }
      if (dragged.current) setDragX(Math.max(0, distance))
    }

    function end(ended: globalThis.PointerEvent) {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      if (!dragged.current) return
      setDragging(false)
      // A cancelled swipe means the browser took over, such as to scroll.
      if (ended.type === 'pointerup' && distance > CLOSE_DISTANCE) close()
      else setDragX(0)
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  let transition: string | undefined
  if (dragging) transition = 'none'
  else if (closing) transition = `transform ${SLIDE_OUT}ms ease-out`

  let transform: string | undefined
  if (closing) transform = OFF_SCREEN
  else if (dragX > 0) transform = `translateX(${-dragX}px)`

  return createPortal(
    <>
      <div className={outside} onClick={close} aria-hidden />
      <div className={frame}>
        <div className={backdrop} style={{ opacity: closing ? 0 : undefined }} onClick={close} aria-hidden />
        <aside
          ref={panelRef}
          role="dialog"
          aria-modal
          aria-label="Menu"
          tabIndex={-1}
          className={panel}
          style={{ transform, transition }}
          onKeyDown={(event) => event.key === 'Escape' && close()}
          onPointerDown={startDrag}
          // Links would otherwise start the browser's own drag and cut the swipe short.
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            // Letting go of a swipe on top of a link shouldn't also open it.
            if (!dragged.current) return
            event.preventDefault()
            event.stopPropagation()
            dragged.current = false
          }}
        >
          <div className={logo}>
            <Wordmark size="md" />
          </div>

          <Button
            size="sm"
            className={logButton}
            onClick={() => {
              close()
              openLog()
            }}
          >
            <PlusIcon />
            Log activity
          </Button>

          <nav className={nav}>
            {[...PAGES, ...MORE_PAGES].map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={cx(pressable, navLink)} onClick={close}>
                <Icon size={22} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className={footer}>
            <Link to="/profile" className={cx(pressable, person)} onClick={close}>
              <Avatar name={user.name} image={user.image} size={38} />
              <span className={personText}>
                <span className={personName}>{user.name}</span>
                <span className={personHandle}>@{user.username}</span>
              </span>
            </Link>
            <IconButton
              label="Settings"
              look="flat"
              onClick={() => {
                close()
                navigate('/settings')
              }}
            >
              <SettingsIcon />
            </IconButton>
          </div>
        </aside>
      </div>
    </>,
    document.body,
  )
}
