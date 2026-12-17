import type { ComponentProps } from 'react'
import { css } from 'styled-system/css'
import { PlusIcon } from './icons'

const button = css({
  position: 'fixed',
  // 22px from the edge of the page column, which is 430px wide at most.
  right: 'max(22px, calc(50% - 193px))',
  bottom: '102px',
  zIndex: 6,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  height: '56px',
  paddingInline: '22px',
  borderRadius: '28px',
  overflow: 'hidden',
  background: 'linear-gradient(180deg, token(colors.accentLight), token(colors.accent))',
  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .4)',
  color: 'white',
  fontSize: '16px',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(1.15)' },
  _active: { transform: 'scale(.95)' },
  // The light that travels around the edge. The mask hides everything but the rim.
  _before: {
    content: '""',
    position: 'absolute',
    inset: 0,
    padding: '1.5px',
    borderRadius: 'inherit',
    background:
      'conic-gradient(from var(--rim-angle), transparent 0 55%, rgb(122 166 255 / .95) 72%, rgb(255 255 255 / .8) 76%, transparent 90%)',
    mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
    animation: 'rim 7s linear infinite',
    pointerEvents: 'none',
  },
  // The light that sweeps across the button.
  _after: {
    content: '""',
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(100deg, transparent 30%, rgb(255 255 255 / .28) 50%, transparent 70%)',
    animation: 'sheen 4.5s ease-in-out infinite',
    pointerEvents: 'none',
  },
})

/** Blue button above the tab bar for adding something, such as Log. */
export function FloatingActionButton({ children, ...props }: Omit<ComponentProps<'button'>, 'className'>) {
  return (
    <button type="button" className={button} {...props}>
      <PlusIcon />
      {children}
    </button>
  )
}
