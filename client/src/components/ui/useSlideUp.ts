import { type CSSProperties, useCallback, useRef, useState } from 'react'
import { css } from 'styled-system/css'

const SLIDE_OUT = 360 // milliseconds
// Far enough for a card that floats above the bottom edge too. The same as _starting below.
const OFF_SCREEN = 'translateY(calc(100% + 60px))'

// A transition rather than an animation, so closing it halfway in turns it around from where it is.
const slideUp = css({
  transition: 'transform .5s token(easings.sheet)',
  _starting: { transform: 'translateY(calc(100% + 60px))' },
})

/**
 * How every popup at the bottom of the screen comes and goes: up from below, and back down.
 * Put className and style on the popup, and pass closing to its Backdrop.
 */
export function useSlideUp() {
  const [closing, setClosing] = useState(false)
  const isClosing = useRef(false)

  /** Slides it away, then runs what comes next. */
  const close = useCallback((then: () => void) => {
    // Already on its way out, such as a tap outside right after Save.
    if (isClosing.current) return
    isClosing.current = true
    setClosing(true)
    // A timer rather than transitionend, which never fires with reduced motion
    // turned on, or while the app is in the background.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(then, reduced ? 0 : SLIDE_OUT)
  }, [])

  // Starts gently, so you see it go. The way in is fast at first, which from here looks like it vanished.
  const style: CSSProperties | undefined = closing
    ? { transform: OFF_SCREEN, transition: `transform ${SLIDE_OUT}ms cubic-bezier(.4, .1, .4, 1)` }
    : undefined

  return { closing, close, className: slideUp, style }
}
