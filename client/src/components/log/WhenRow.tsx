import { css } from 'styled-system/css'
import { formatWhen } from '../../lib/dates'
import { CalendarIcon, ChevronRightIcon } from '../ui/icons'
import { divider } from './sheetStyles'

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  width: '100%',
  color: 'text',
  fontSize: '15px',
  lineHeight: 1.2,
  textAlign: 'left',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(1.15)' },
  _active: { transform: 'scale(.97)' },
})

const icon = css({ display: 'flex', color: 'subtle' })
const label = css({ flex: 1 })
const value = css({ color: 'soft', whiteSpace: 'nowrap' })
const chevron = css({ display: 'flex', color: 'faint' })

type WhenRowProps = {
  date: Date
  onClick: () => void
  /** Space around the row, which differs between the Log and Edit sheets. */
  className?: string
}

/** The "When" row in a sheet: shows the day and time, and opens the When sheet. */
export function WhenRow({ date, onClick, className }: WhenRowProps) {
  // The margins go on a wrapper, because a button doesn't stretch to fill its parent.
  return (
    <div className={`${divider} ${className ?? ''}`}>
      <button type="button" className={row} onClick={onClick}>
        <span className={icon}>
          <CalendarIcon />
        </span>
        <span className={label}>When</span>
        <span className={value}>{formatWhen(date)}</span>
        <span className={chevron}>
          <ChevronRightIcon />
        </span>
      </button>
    </div>
  )
}
