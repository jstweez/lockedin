import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { css, cx } from 'styled-system/css'

const SLIDE_OUT = 250 // milliseconds, the same as the closing transitions below

const backdrop = css({
  position: 'fixed',
  inset: 0,
  zIndex: 20,
  background: 'rgb(0 0 0 / .35)',
  animation: 'fadeIn .25s ease-out',
  transition: 'opacity .25s',
})
const backdropLeaving = css({ opacity: 0 })

const stack = css({
  position: 'fixed',
  left: '10px',
  right: '10px',
  bottom: 'calc(30px + env(safe-area-inset-bottom))',
  zIndex: 20,
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  maxWidth: '410px',
  marginInline: 'auto',
  textAlign: 'center',
  // Slides up from below the screen, like the sheets.
  animation: 'cardIn .5s token(easings.sheet) backwards',
  transition: 'transform .25s cubic-bezier(.4, 0, 1, 1)',
})

const card = css({
  borderRadius: '22px',
  overflow: 'hidden',
  background: 'rgb(48 50 56 / .96)',
  boxShadow: '0 20px 50px rgb(0 0 0 / .5)',
})

const text = css({ paddingTop: '18px', paddingInline: '22px', paddingBottom: '16px' })
const titleStyle = css({ color: 'soft', fontSize: '14px', fontWeight: 600, lineHeight: 1.2 })
const messageStyle = css({ marginTop: '6px', color: 'muted', fontSize: '13px', lineHeight: 1.45 })

const choice = css({
  display: 'block',
  width: '100%',
  paddingBlock: '17px',
  fontSize: '18px',
  fontWeight: 600,
  lineHeight: 1.2,
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _active: { transform: 'scale(.98)' },
})

const confirmStyle = css({
  borderTop: '1px solid rgb(255 255 255 / .07)',
  color: 'danger',
  _hover: { background: 'rgb(255 255 255 / .04)' },
  _active: { background: 'rgb(255 255 255 / .06)' },
})

const cancelStyle = css({
  borderRadius: '22px',
  background: 'rgb(58 60 66 / .98)',
  boxShadow: '0 20px 50px rgb(0 0 0 / .5)',
  color: 'white',
  _hover: { background: 'rgb(64 66 72 / .98)' },
  _active: { background: 'rgb(70 72 78 / .98)' },
})

type ConfirmSheetProps = {
  title: string
  message: string
  /** The red button, such as "Delete entry". */
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** Asks before doing something that can't be undone, with the choices at the bottom of the screen. */
export function ConfirmSheet({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmSheetProps) {
  const [leaving, setLeaving] = useState(false)
  const isLeaving = useRef(false)

  // Slides the card back down and fades the backdrop, then runs the choice.
  function leave(then: () => void) {
    if (isLeaving.current) return
    isLeaving.current = true
    setLeaving(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(then, reduced ? 0 : SLIDE_OUT)
  }

  return createPortal(
    <>
      <div className={cx(backdrop, leaving && backdropLeaving)} onClick={() => leave(onCancel)} aria-hidden />
      <div
        role="alertdialog"
        aria-modal
        aria-label={title}
        className={stack}
        // Inline, so it wins over the slide-in animation's end state.
        style={leaving ? { transform: 'translateY(calc(100% + 60px))' } : undefined}
      >
        <div className={card}>
          <div className={text}>
            <p className={titleStyle}>{title}</p>
            <p className={messageStyle}>{message}</p>
          </div>
          <button type="button" className={`${choice} ${confirmStyle}`} onClick={() => leave(onConfirm)}>
            {confirmLabel}
          </button>
        </div>
        <button type="button" className={`${choice} ${cancelStyle}`} onClick={() => leave(onCancel)} autoFocus>
          Cancel
        </button>
      </div>
    </>,
    document.body,
  )
}
