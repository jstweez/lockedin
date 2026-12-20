import type { ComponentProps } from 'react'
import { Link, type LinkProps } from 'react-router'
import { css, cva, cx } from 'styled-system/css'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'google' | 'github'

const button = cva({
  base: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    flexShrink: 0,
    fontWeight: 600,
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    WebkitTouchCallout: 'none',
    userSelect: 'none',
    transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
    // Every button shrinks a little when pressed.
    _active: { transform: 'scale(.95)' },
    _focusVisible: { outline: '2px solid token(colors.accentLight)', outlineOffset: '3px' },
    _disabled: { cursor: 'default', opacity: 0.35 },
  },
  variants: {
    variant: {
      // The main action on a screen: white.
      primary: {
        height: '54px',
        borderRadius: '27px',
        background: 'white',
        color: '#15161a',
        fontSize: '16px',
        boxShadow: '0 12px 30px rgb(0 0 0 / .45)',
        _hover: { filter: 'brightness(.92)' },
      },
      // A second choice under the main one, such as Cancel.
      secondary: {
        height: '50px',
        borderRadius: '25px',
        background: 'rgb(255 255 255 / .08)',
        color: 'text',
        fontSize: '16px',
        _hover: { background: 'rgb(255 255 255 / .12)' },
      },
      // Something that takes a thing away, such as Remove widget: red on a faint red fill.
      danger: {
        height: '50px',
        borderRadius: '25px',
        background: 'rgb(229 72 77 / .12)',
        color: 'danger',
        fontSize: '16px',
        _hover: { background: 'rgb(229 72 77 / .18)' },
      },
      // A quiet choice with no fill until the mouse is over it, such as Log another.
      ghost: {
        height: '50px',
        borderRadius: '25px',
        color: 'text',
        fontSize: '16px',
        _hover: { background: 'rgb(255 255 255 / .06)' },
      },
      // Small and outlined, such as Sign in at the top of the landing page.
      outline: {
        height: '38px',
        paddingInline: '16px',
        borderRadius: '19px',
        border: '1px solid rgb(255 255 255 / .16)',
        color: 'white',
        fontSize: '14px',
        _hover: { background: 'rgb(255 255 255 / .06)', borderColor: 'rgb(255 255 255 / .24)' },
      },
      // Sign in with Google or GitHub, in their own button colors.
      google: {
        height: '54px',
        borderRadius: '27px',
        background: 'white',
        color: '#1f1f1f',
        fontSize: '15px',
        boxShadow: '0 10px 26px rgb(0 0 0 / .4)',
        _hover: { filter: 'brightness(.92)' },
      },
      github: {
        height: '54px',
        borderRadius: '27px',
        border: '1px solid rgb(255 255 255 / .16)',
        background: '#131314',
        color: '#e3e3e3',
        fontSize: '15px',
        _hover: { background: '#1c1c1e', borderColor: 'rgb(255 255 255 / .24)' },
      },
    },
    // sm is for tighter places, such as Log activity in the sidebar.
    size: {
      md: {},
      sm: { height: '46px', borderRadius: '23px', gap: '8px', fontSize: '15px', boxShadow: '0 8px 22px rgb(0 0 0 / .35)' },
    },
    // Full width by default. "fit" is as wide as the words, with room on the sides.
    width: {
      full: { width: '100%' },
      fit: { paddingInline: '24px' },
    },
  },
  compoundVariants: [{ variant: 'outline', css: { width: 'auto' } }],
  defaultVariants: { variant: 'primary', size: 'md', width: 'full' },
})

// A band of light that sweeps across the button every few seconds, for the one big call to action.
const shineStyle = css({
  overflow: 'hidden',
  _after: {
    content: '""',
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(100deg, transparent 30%, rgb(255 255 255 / .28) 50%, transparent 70%)',
    animation: 'sheen 4.5s ease-in-out infinite',
    pointerEvents: 'none',
  },
})

type Look = {
  variant?: ButtonVariant
  size?: 'md' | 'sm'
  width?: 'full' | 'fit'
  /** The sweeping light, for the main call to action on the landing page. */
  shine?: boolean
}

function buttonClass({ variant, size, width, shine }: Look, className?: string) {
  return cx(button({ variant, size, width: variant === 'outline' ? 'fit' : width }), shine && shineStyle, className)
}

/** A pill-shaped button. Every button in the app is one of these, or one of the round icon buttons. */
export function Button({ variant, size, width, shine, className, type = 'button', ...props }: ComponentProps<'button'> & Look) {
  return <button type={type} className={buttonClass({ variant, size, width, shine }, className)} {...props} />
}

/** A Button that goes to another page. */
export function ButtonLink({ variant, size, width, shine, className, ...props }: LinkProps & Look) {
  return <Link className={buttonClass({ variant, size, width, shine }, className)} {...props} />
}
