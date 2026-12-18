import type { ComponentProps } from 'react'
import { css, cva, cx } from 'styled-system/css'

type IconButtonProps = ComponentProps<'button'> & {
  /** Read out by screen readers, since the button only shows an icon. */
  label: string
  /** Shows a small dot in the corner, for something new. */
  dot?: boolean
  /** md for the top bar, sm for the smaller buttons at the top of a sheet. */
  size?: 'md' | 'sm'
  /** glass floats over the page. flat sits on a panel, such as Settings in the sidebar. */
  look?: 'glass' | 'flat'
}

const button = cva({
  base: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    WebkitTouchCallout: 'none',
    userSelect: 'none',
    transition:
      'transform .35s token(easings.spring), background .2s, border-color .2s, box-shadow .2s',
    _active: { transform: 'scale(1.1)' },
  },
  variants: {
    look: {
      glass: {
        layerStyle: 'glass',
        // The glass catches a little more light under the mouse.
        _hover: {
          background: 'linear-gradient(135deg, rgb(255 255 255 / .16), rgb(255 255 255 / .05))',
          borderColor: 'rgb(255 255 255 / .18)',
        },
        // Pressing swells the glass and lets more light through.
        _active: {
          background: 'linear-gradient(135deg, rgb(255 255 255 / .22), rgb(255 255 255 / .08))',
          borderColor: 'rgb(255 255 255 / .24)',
          boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .3), 0 16px 36px rgb(0 0 0 / .4)',
        },
      },
      flat: {
        background: 'rgb(255 255 255 / .06)',
        color: 'soft',
        _hover: { background: 'rgb(255 255 255 / .1)' },
        _active: { background: 'rgb(255 255 255 / .14)' },
      },
    },
    size: {
      md: { width: '44px', height: '44px', borderRadius: '22px' },
      sm: { width: '34px', height: '34px', borderRadius: '17px' },
    },
  },
  defaultVariants: { size: 'md', look: 'glass' },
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

/** Round button for a single icon, such as menu, back or info. */
export function IconButton({ label, dot, size, look, className, children, ...props }: IconButtonProps) {
  return (
    <button type="button" aria-label={label} className={cx(button({ size, look }), className)} {...props}>
      {children}
      {dot && <span className={dotStyle} />}
    </button>
  )
}
