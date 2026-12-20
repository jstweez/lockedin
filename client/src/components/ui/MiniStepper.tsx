import { css, cva } from 'styled-system/css'

const wrap = css({ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 })

const button = css({
  width: '36px',
  height: '36px',
  flexShrink: 0,
  borderRadius: '18px',
  background: 'rgb(255 255 255 / .08)',
  color: 'text',
  fontSize: '20px',
  lineHeight: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, opacity .2s',
  _hover: { background: 'rgb(255 255 255 / .13)' },
  _active: { transform: 'scale(.9)' },
  _disabled: { opacity: 0.4, cursor: 'default' },
})

const valueBox = cva({
  base: { textAlign: 'center', whiteSpace: 'nowrap' },
  variants: {
    // row: "5 /wk" in one weight, in a list row. stacked: a bigger number with a small gray "/wk".
    look: { row: { width: '52px', fontSize: '17px', fontWeight: 700 }, split: { width: '58px' } },
  },
})
const bigNumber = css({ display: 'inline-block', fontSize: '20px', fontWeight: 700, animation: 'nudge .3s cubic-bezier(.2, .8, .2, 1.2)' })
const small = css({ color: 'muted', fontSize: '12px' })
const nudge = css({ display: 'inline-block', animation: 'nudge .3s cubic-bezier(.2, .8, .2, 1.2)' })

type MiniStepperProps = {
  value: number
  /** After the number, such as "/wk". */
  suffix: string
  min: number
  max: number
  onChange: (value: number) => void
  /** Read out for the buttons, such as "days" in "Fewer days". */
  noun: string
  look?: 'row' | 'split'
}

/** A small number between - and + buttons, such as days a week in a list. */
export function MiniStepper({ value, suffix, min, max, onChange, noun, look = 'row' }: MiniStepperProps) {
  return (
    <span className={wrap}>
      <button
        type="button"
        aria-label={`Fewer ${noun}`}
        className={button}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <span className={valueBox({ look })} aria-live="polite">
        {look === 'split' ? (
          <>
            <span key={value} className={bigNumber}>
              {value}
            </span>
            <span className={small}> {suffix}</span>
          </>
        ) : (
          <span key={value} className={nudge}>
            {value} {suffix}
          </span>
        )}
      </span>
      <button
        type="button"
        aria-label={`More ${noun}`}
        className={button}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        +
      </button>
    </span>
  )
}
