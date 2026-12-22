import type { CSSProperties, ReactNode } from 'react'
import { css, cva, cx } from 'styled-system/css'
import { ChevronRightIcon } from './icons'
import { pressable } from './motion'

// The line sits here, outside the part that shrinks when pressed, so it stays still.
const wrap = css({
  position: 'relative',
  // A line between rows, but not above the first row.
  '& + &::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 'var(--line-start)',
    right: 0,
    height: '1px',
    background: 'rgb(255 255 255 / .06)',
  },
})
const row = css({
  width: '100%',
  minHeight: '54px',
  display: 'flex',
  alignItems: 'center',
  textAlign: 'left',
})
const badge = css({
  width: '30px',
  height: '30px',
  flexShrink: 0,
  marginRight: '14px',
  borderRadius: '8px',
  color: 'white',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})
const body = css({ flex: 1, minWidth: 0, alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: '8px' })
const text = css({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' })
// The color is set here rather than left to the row, since a button on iPhone doesn't pass its color on.
const labelStyle = cva({
  base: { fontSize: '16px', lineHeight: 1.25, whiteSpace: 'nowrap' },
  variants: { tone: { normal: { color: 'text' }, danger: { color: '#ff6b6b' }, muted: { color: 'subtle' } } },
})
const subtitleStyle = css({ color: 'muted', fontSize: '12px', lineHeight: 1.3, whiteSpace: 'nowrap' })
const valueStyle = css({ color: 'muted', fontSize: '15px', whiteSpace: 'nowrap' })
const chevron = css({ display: 'flex', color: '#6c6f77' })

type ListRowProps = {
  /** A small white icon on a colored square. Leave it out for a row with just words. */
  icon?: ReactNode
  iconColor?: string
  label: string
  /** A small gray line under the label. */
  subtitle?: string
  /** Gray text on the right, such as "Google". */
  value?: string
  /** Something to change on the right, such as a stepper or lb / kg. The row itself isn't tappable then. */
  control?: ReactNode
  /** Red for Sign out. */
  tone?: 'normal' | 'danger' | 'muted'
  /** Makes the row a button, with a chevron unless it's a red one. */
  onClick?: () => void
}

/** One row of a settings list: icon, label, and a value or control on the right. Put rows in a <section>. */
export function ListRow({ icon, iconColor, label, subtitle, value, control, tone = 'normal', onClick }: ListRowProps) {
  const content = (
    <>
      {icon && (
        <span className={badge} style={{ background: iconColor }} aria-hidden>
          {icon}
        </span>
      )}
      <span className={body}>
        <span className={text}>
          <span className={labelStyle({ tone })}>
            {label}
          </span>
          {subtitle && <span className={subtitleStyle}>{subtitle}</span>}
        </span>
        {value && <span className={valueStyle}>{value}</span>}
        {control}
        {onClick && !control && tone === 'normal' && (
          <span className={chevron}>
            <ChevronRightIcon />
          </span>
        )}
      </span>
    </>
  )
  return (
    // The line starts at the text: past the icon and the gap after it, if there is one.
    <div className={wrap} style={{ '--line-start': icon ? '44px' : '0px' } as CSSProperties}>
      {!onClick || control ? (
        <div className={row}>{content}</div>
      ) : (
        <button type="button" className={cx(row, pressable)} onClick={onClick}>
          {content}
        </button>
      )}
    </div>
  )
}
