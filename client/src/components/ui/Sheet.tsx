import {
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { css, cx } from 'styled-system/css'
import { SheetContext, type SheetControls } from './sheetContext'
import { useLockScroll } from './useLockScroll'

// Dragging the top of the sheet down this far, or flicking it, closes it.
const CLOSE_DISTANCE = 120
const CLOSE_SPEED = 0.6 // pixels per millisecond
const SLIDE_OUT = 300 // milliseconds, the same as the transition on the panel

const backdrop = css({
  position: 'fixed',
  inset: 0,
  zIndex: 20,
  // The page behind fades back, as on the board.
  background: 'rgb(16 17 19 / .7)',
  animation: 'fadeIn .3s ease-out',
  transition: 'opacity .3s',
})

const panel = css({
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 20,
  display: 'flex',
  flexDirection: 'column',
  maxWidth: '430px',
  marginInline: 'auto',
  borderTopRadius: '32px',
  background: 'linear-gradient(180deg, #2a2c31, #222327)',
  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .12), 0 -20px 50px rgb(0 0 0 / .5)',
  outline: 'none',
  // "backwards" lets go once it's in, so dragging can move the sheet.
  animation: 'sheetIn .5s token(easings.sheet) backwards',
  transition: 'transform .3s token(easings.sheet)',
})

// The grabber and the bar under it. Dragging here pulls the sheet down.
const handle = css({ flexShrink: 0, paddingTop: '8px', touchAction: 'none', userSelect: 'none' })

const grabber = css({
  display: 'block',
  width: '38px',
  height: '5px',
  marginInline: 'auto',
  borderRadius: '3px',
  background: 'rgb(255 255 255 / .22)',
})

const content = css({
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  // No scrollbar, as on a phone, so it never takes room from the sheet on a computer.
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
})

// Once scrolled, the content fades out into the sheet's color under the header,
// instead of being cut off by a hard line. A mask, so it matches any sheet's background.
const contentScrolled = css({
  maskImage: 'linear-gradient(to bottom, transparent, black 32px)',
})

type SheetProps = {
  /** Read out by screen readers, such as "Log an activity". */
  label: string
  /**
   * The least space to leave above the sheet. It's only as tall as what's in it, and once it
   * reaches this, the rest scrolls.
   */
  top?: number
  /** Space under the last thing in the sheet, above the home bar. */
  bottomSpace: number
  /** Usually a SheetBar: stays put while the rest scrolls. */
  header?: ReactNode
  children: ReactNode
  /** Runs once the sheet has slid away. */
  onClose: () => void
  /** Lets the page close the sheet itself, such as after Save: sheetRef.current.close(). */
  ref?: Ref<SheetControls>
}

/** A panel that slides up over the page. Close it with Cancel, a tap outside or a swipe down. */
export function Sheet({ label, top = 40, bottomSpace, header, children, onClose, ref }: SheetProps) {
  const [closing, setClosing] = useState(false)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const isClosing = useRef(false)
  const dragged = useRef(false)
  const panelRef = useRef<HTMLElement>(null)

  useLockScroll()

  // Move focus into the sheet, so the keyboard and screen readers start there.
  useEffect(() => {
    panelRef.current?.focus()
  }, [])

  const controls = useMemo<SheetControls>(
    () => ({
      close: (then?: () => void) => {
        // Already on its way out, such as a tap outside right after Save.
        if (isClosing.current) return
        isClosing.current = true
        setClosing(true)
        // A timer rather than transitionend, which never fires with reduced motion
        // turned on, or while the app is in the background.
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        setTimeout(
          () => {
            onClose()
            then?.()
          },
          reduced ? 0 : SLIDE_OUT,
        )
      },
    }),
    [onClose],
  )
  useImperativeHandle(ref, () => controls, [controls])

  // Follows the pointer anywhere on the screen once it's down on the top of the sheet,
  // so a mouse can't slip off the handle mid-drag.
  function startDrag(event: PointerEvent) {
    const startY = event.clientY
    const startTime = event.timeStamp
    let distance = 0
    dragged.current = false

    function move(moved: globalThis.PointerEvent) {
      distance = moved.clientY - startY
      // A few pixels of wobble is still a tap, not a drag.
      if (!dragged.current && distance > 6) {
        dragged.current = true
        setDragging(true)
      }
      if (dragged.current) setDragY(Math.max(0, distance))
    }

    function end(ended: globalThis.PointerEvent) {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      if (!dragged.current) return
      setDragging(false)
      const speed = distance / Math.max(1, ended.timeStamp - startTime)
      if (distance > CLOSE_DISTANCE || speed > CLOSE_SPEED) controls.close()
      else setDragY(0)
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  // After a drag, the pointer lifting off a button shouldn't also press it.
  function swallowClickAfterDrag(event: MouseEvent) {
    if (!dragged.current) return
    event.preventDefault()
    event.stopPropagation()
    dragged.current = false
  }

  let transform: string | undefined
  if (closing) transform = 'translateY(100%)'
  else if (dragY > 0) transform = `translateY(${dragY}px)`

  return createPortal(
    <SheetContext value={controls}>
      <div className={backdrop} style={{ opacity: closing ? 0 : 1 }} onClick={() => controls.close()} aria-hidden />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        className={panel}
        style={{ maxHeight: `calc(100dvh - ${top}px)`, transform, transition: dragging ? 'none' : undefined }}
      >
        <div
          className={handle}
          onPointerDown={startDrag}
          onClickCapture={swallowClickAfterDrag}
        >
          <span className={grabber} aria-hidden />
          {header}
        </div>
        <div
          className={cx(content, scrolled && contentScrolled)}
          style={{ paddingBottom: `calc(${bottomSpace}px + env(safe-area-inset-bottom))` }}
          onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
        >
          {children}
        </div>
      </section>
    </SheetContext>,
    document.body,
  )
}
