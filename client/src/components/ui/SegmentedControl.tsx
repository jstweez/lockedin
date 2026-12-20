import { cva } from 'styled-system/css'

const track = cva({
  base: { display: 'flex' },
  variants: {
    look: {
      // Full width glass, such as All, To-do and Reminders.
      glass: { layerStyle: 'glass', height: '50px', padding: '5px', gap: '2px', borderRadius: '25px' },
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
      inline: { minWidth: '64px', height: '34px', paddingInline: '14px', borderRadius: '17px', fontSize: '14px' },
    },
    selected: {
      true: { background: 'white', color: '#15161a' },
      false: { color: 'subtle', _hover: { color: 'text' } },
    },
  },
  compoundVariants: [{ look: 'glass', selected: true, css: { boxShadow: '0 2px 8px rgb(0 0 0 / .35)' } }],
})

type SegmentedControlProps<T extends string> = {
  options: { value: T; label: string }[]
  selected: T
  onSelect: (value: T) => void
  /** Read out by screen readers, such as "Body weight unit". */
  label: string
  look?: 'glass' | 'inline'
}

/** Two to four options side by side, with the picked one in white. */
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
