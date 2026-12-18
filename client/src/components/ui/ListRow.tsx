import type { ReactNode } from 'react'
import { css, cx } from 'styled-system/css'
import { ChevronRightIcon } from './icons'
import { pressable } from './motion'

const row = css({
  width: '100%',
  minHeight: '54px',
  display: 'flex',
  alignItems: 'center',
  textAlign: 'left',
  // A line between rows, from the text onward, but not above the first row.
  '& + & > span:last-child': { boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .06)' },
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
const labelStyle = css({ flex: 1, fontSize: '16px', whiteSpace: 'nowrap' })
const valueStyle = css({ color: 'muted', fontSize: '15px', whiteSpace: 'nowrap' })
const chevron = css({ display: 'flex', color: '#6c6f77' })

const TONES = { normal: 'text', danger: '#ff6b6b', muted: '#a3a6ae' }

type ListRowProps = {
  /** A small white icon on a colored square. */
  icon: ReactNode
  iconColor: string
  label: string
  /** Gray text on the right, such as "Google". */
  value?: string
  /** Red for Sign out. */
  tone?: keyof typeof TONES
  /** Makes the row a button, with a chevron unless it's a red one. */
  onClick?: () => void
}

/** One row of a settings list: icon, label, and a value on the right. Put rows in a <section>. */
export function ListRow({ icon, iconColor, label, value, tone = 'normal', onClick }: ListRowProps) {
  const content = (
    <>
      <span className={badge} style={{ background: iconColor }} aria-hidden>
        {icon}
      </span>
      <span className={body}>
        <span className={labelStyle} style={{ color: TONES[tone] }}>
          {label}
        </span>
        {value && <span className={valueStyle}>{value}</span>}
        {onClick && tone === 'normal' && (
          <span className={chevron}>
            <ChevronRightIcon />
          </span>
        )}
      </span>
    </>
  )
  if (!onClick) return <div className={row}>{content}</div>
  return (
    <button type="button" className={cx(row, pressable)} onClick={onClick}>
      {content}
    </button>
  )
}
