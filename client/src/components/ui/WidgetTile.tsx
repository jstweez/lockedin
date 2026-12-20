import { Link } from 'react-router'
import { css, cva } from 'styled-system/css'
import { type HabitId, shownHabit } from '../../lib/habits'
import { AppIcon } from './AppIcon'
import { pressable } from './motion'

const tile = css({ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px' })

const iconButton = cva({
  base: {
    display: 'flex',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: 'transform .2s token(easings.smooth), opacity .25s',
    _active: { transform: 'scale(.92)' },
    _focusVisible: { outline: '2px solid token(colors.accentLight)', outlineOffset: '3px', borderRadius: '19px' },
  },
  variants: { on: { true: {}, false: { opacity: 0.38, _hover: { opacity: 0.55 } } } },
})

// A check or a plus on the corner of the icon.
const mark = cva({
  base: {
    position: 'absolute',
    top: '-6px',
    left: '50%',
    transform: 'translateX(22px)',
    width: '22px',
    height: '22px',
    borderRadius: '11px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 800,
    lineHeight: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 0 3px token(colors.base)',
    pointerEvents: 'none',
    transition: 'background .25s',
  },
  variants: { on: { true: { background: '#5b8def' }, false: { background: '#3a3c42' } } },
})
// Keyed by on, so the mark pops each time it changes.
const markInner = css({ display: 'flex', animation: 'pop .3s cubic-bezier(.2, .8, .2, 1.3)' })

const name = cva({
  base: { fontSize: '12px', fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap', transition: 'color .25s' },
  variants: { on: { true: { color: 'text' }, false: { color: 'muted' } } },
})

type WidgetTileProps = {
  habit: HabitId
  /** Whether you track it now. */
  on: boolean
  onToggle: () => void
  /** Where the name goes, the habit's settings. */
  to: string
}

/** A habit on the Widgets screen: tap the icon to add or remove it, tap the name for its settings. */
export function WidgetTile({ habit, on, onToggle, to }: WidgetTileProps) {
  const info = shownHabit(habit)
  return (
    <div className={tile}>
      <button
        type="button"
        className={iconButton({ on })}
        aria-pressed={on}
        aria-label={`${on ? 'Remove' : 'Add'} ${info.name}`}
        onClick={onToggle}
      >
        <AppIcon habit={habit} size={64} />
      </button>
      <span className={mark({ on })} aria-hidden>
        <span key={String(on)} className={markInner}>
          {on ? '✓' : '+'}
        </span>
      </span>
      <Link to={to} className={`${name({ on })} ${pressable}`}>
        {info.shortName ?? info.name}
      </Link>
    </div>
  )
}
