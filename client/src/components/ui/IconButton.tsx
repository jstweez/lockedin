import type { ComponentProps } from 'react'
import { css, cx } from 'styled-system/css'

type IconButtonProps = ComponentProps<'button'> & {
  /** Read out by screen readers, since the button only shows an icon. */
  label: string
  /** Shows a small dot in the corner, for something new. */
  dot?: boolean
}

const button = css({
  layerStyle: 'glass',
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: '44px',
  height: '44px',
  borderRadius: '22px',
  cursor: 'pointer',
  transition: 'transform .2s token(easings.smooth)',
  _active: { transform: 'scale(.95)' },
})

const dotStyle = css({
  position: 'absolute',
  top: '9px',
  right: '10px',
  width: '8px',
  height: '8px',
  borderRadius: '4px',
  background: 'notice',
})

/** Round glass button for a single icon, such as menu, back or info. */
export function IconButton({ label, dot, className, children, ...props }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} className={cx(button, className)} {...props}>
      {children}
      {dot && <span className={dotStyle} />}
    </button>
  )
}
