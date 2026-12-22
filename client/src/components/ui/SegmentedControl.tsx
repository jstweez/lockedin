import { cva } from 'styled-system/css'

const track = cva({
  base: { display: 'flex' },
  variants: {
    look: {
      // Full width glass, such as All, To-do and Reminders.
      glass: { layerStyle: 'glass', height: '50px', padding: '5px', gap: '2px', borderRadius: '25px' },
      // Smaller glass, beside a round button, such as 1M, 3M, 1Y and All on Progress.
      compact: { layerStyle: 'glass', flex: 1, height: '44px', padding: '4px', gap: '2px', borderRadius: '22px' },
      // Small, beside a label in a list, such as lb and kg on the Units screen.
      inline: { flexShrink: 0, padding: '3px', borderRadius: '20px', background: 'rgb(255 255 255 / .07)' },
    },
  },
})

const option = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: 'transform .2s token(easings.smooth), background .2s, color .2s, box-shadow .2s',
    _active: { transform: 'scale(.95)' },
    _focusVisible: { outline: '2px solid token(colors.accentLight)', outlineOffset: '2px' },
  },
  variants: {
    look: {
      glass: { flex: 1, height: '100%', borderRadius: '20px', fontSize: '15px' },
      compact: { flex: 1, height: '100%', borderRadius: '18px', fontSize: '13px' },
      inline: { minWidth: '64px', height: '34px', paddingInline: '14px', borderRadius: '17px', fontSize: '14px' },
    },
    selected: {
      true: { background: 'white', color: '#15161a' },
      false: { color: 'subtle', _hover: { color: 'text' } },
    },
  },
  compoundVariants: [{ look: ['glass', 'compact'], selected: true, css: { boxShadow: '0 2px 8px rgb(0 0 0 / .35)' } }],
})

type SegmentedControlProps<T extends string> = {
  options: { value: T; label: string }[]
  selected: T | undefined
  onSelect: (value: T) => void
  /** Read out by screen readers, such as "Body weight unit". */
  label: string
  look?: 'glass' | 'compact' | 'inline'
}

/** Two to four options side by side, with the picked one in white. None is picked if `selected` isn't one of them. */
export function SegmentedControl<T extends string>({ options, selected, onSelect, label, look = 'glass' }: SegmentedControlProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={track({ look })}>
      {options.map((item) => {
        const isSelected = item.value === selected
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={option({ look, selected: isSelected })}
            onClick={() => onSelect(item.value)}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
