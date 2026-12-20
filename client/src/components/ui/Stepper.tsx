import { cva } from 'styled-system/css'

// lg is the Log sheet, md is the smaller one in Edit entry.
const stepper = cva({
  base: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  variants: { size: { lg: { height: '120px' }, md: {} } },
})

const button = cva({
  base: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgb(255 255 255 / .08)',
    boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .12)',
    color: 'white',
    lineHeight: 1,
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
    _hover: { background: 'rgb(255 255 255 / .13)' },
    _active: { transform: 'scale(.92)' },
    _disabled: { opacity: 0.4, cursor: 'default' },
  },
  variants: {
    size: {
      lg: { width: '52px', height: '52px', borderRadius: '26px', fontSize: '26px', fontWeight: 500 },
      md: { width: '48px', height: '48px', borderRadius: '24px', fontSize: '24px' },
    },
  },
})

const middle = cva({
  base: { display: 'flex', alignItems: 'center' },
  variants: {
    // The caption under the number, or beside it on the same line, such as "5 days".
    captionBeside: { false: { flexDirection: 'column' }, true: { alignItems: 'baseline', gap: '8px' } },
  },
})

const number = cva({
  base: {
    fontFamily: 'serif',
    fontWeight: 500,
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    animation: 'nudge .3s cubic-bezier(.2, .8, .2, 1.2)',
  },
  variants: { size: { lg: { fontSize: '64px' }, md: { fontSize: '56px' } } },
})

const caption = cva({
  base: { color: 'subtle', lineHeight: 1.2, whiteSpace: 'nowrap' },
  variants: {
    size: { lg: { marginTop: '4px', fontSize: '15px' }, md: { marginTop: '6px', fontSize: '13px' } },
    captionBeside: { false: {}, true: { marginTop: 0, fontSize: '16px' } },
  },
})

type StepperProps = {
  /** The number as shown, such as "3" or "1h 30m". */
  display: string
  /** Under the number, such as "games" or "5 min steps". */
  caption: string
  onLess: () => void
  onMore: () => void
  /** Turns off the minus button, such as at the smallest amount. */
  atMin?: boolean
  /** Read out for the buttons, such as "5 minutes" in "5 minutes less". */
  stepLabel?: string
  size?: 'lg' | 'md'
  /** Puts the caption beside the number instead of under it. */
  captionBeside?: boolean
  /** Turns off the plus button, such as at 7 days a week. */
  atMax?: boolean
  className?: string
}

/** A big number between - and + buttons. */
export function Stepper({
  display,
  caption: captionText,
  onLess,
  onMore,
  atMin,
  stepLabel,
  size = 'lg',
  captionBeside = false,
  atMax,
  className,
}: StepperProps) {
  return (
    <div className={`${stepper({ size })} ${className ?? ''}`}>
      <button
        type="button"
        aria-label={stepLabel ? `${stepLabel} less` : 'Less'}
        className={button({ size })}
        onClick={onLess}
        disabled={atMin}
      >
        −
      </button>
      <div className={middle({ captionBeside })} aria-live="polite">
        {/* Keyed by the value, so it plays the nudge again each time it changes. */}
        <span key={display} className={number({ size })}>
          {display}
        </span>
        <span className={caption({ size, captionBeside })}>{captionText}</span>
      </div>
      <button
        type="button"
        aria-label={stepLabel ? `${stepLabel} more` : 'More'}
        className={button({ size })}
        onClick={onMore}
        disabled={atMax}
      >
        +
      </button>
    </div>
  )
}
