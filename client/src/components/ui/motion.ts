import { css } from 'styled-system/css'

// Motion every screen shares, so things come in and react to touch the same way everywhere.

/**
 * Rises into place when the page opens. Stagger with style={{ animationDelay }}.
 * "backwards" holds the start until it begins, then lets go once it's in, so the element's
 * own press and hover transforms still work afterwards. "both" would freeze them.
 * PageStack sets --rise to none on a page you go back to.
 */
export const rise = css({ animation: 'var(--rise, rise) .6s token(easings.smooth) backwards' })

/**
 * Reacts to the mouse and to a tap: dims a little under the mouse, shrinks when pressed.
 * For anything tappable that isn't one of the button components, such as a row or the logo.
 */
export const pressable = css({
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  userSelect: 'none',
  transition: 'transform .2s token(easings.smooth), opacity .2s, color .2s, background .2s, filter .2s',
  _hover: { opacity: 0.8 },
  _active: { transform: 'scale(.96)' },
  _focusVisible: { outline: '2px solid token(colors.accentLight)', outlineOffset: '3px' },
})
