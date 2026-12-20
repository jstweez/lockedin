import { css } from 'styled-system/css'

// Fades in with a transition too, so closing a popup halfway in fades from there.
const screen = css({ position: 'fixed', inset: 0, zIndex: 20, transition: 'opacity .25s ease-out', _starting: { opacity: 0 } })
// The app's column: the whole screen on a phone, the middle of it on a computer.
const column = css({ height: '100%', maxWidth: '430px', marginInline: 'auto' })

type BackdropProps = {
  /** How dark the page behind gets, such as "rgb(0 0 0 / .35)". */
  color: string
  /** Fades it away again. */
  leaving: boolean
  onClick: () => void
}

/** Dims the app behind a popup. On a computer a click beside the app counts too, but only the app dims. */
export function Backdrop({ color, leaving, onClick }: BackdropProps) {
  return (
    <div className={screen} style={{ opacity: leaving ? 0 : 1 }} onClick={onClick} aria-hidden>
      <div className={column} style={{ background: color }} />
    </div>
  )
}
