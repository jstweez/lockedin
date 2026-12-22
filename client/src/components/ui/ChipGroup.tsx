import { cva } from 'styled-system/css'

const group = cva({
  base: { display: 'flex' },
  variants: {
    look: {
      // Equal chips across the full width, such as amounts. The picked one turns white.
      fill: { gap: '6px' },
      // Chips as wide as their text, such as Today and Yesterday. The picked one gets brighter.
      soft: { gap: '8px' },
      // Chips as wide as their text that wrap onto more lines, such as username ideas. The picked one turns white.
      pick: { gap: '8px', flexWrap: 'wrap' },
      // Three bigger chips to a row, such as a daily target. The picked one turns white.
      grid: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' },
      // One line that scrolls sideways, such as habits on Progress. Put it edge to edge: it keeps 24px inside each end.
      // The picked one turns white.
      scroll: {
        gap: '8px',
        overflowX: 'auto',
        paddingInline: '24px',
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      },
    },
  },
})

const chip = cva({
  base: {
    height: '36px',
    borderRadius: '18px',
    fontSize: '13px',
    fontWeight: 600,
    lineHeight: 1.2,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    WebkitTapHighlightColor: 'transparent',
    transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
    _hover: { filter: 'brightness(1.15)' },
    _active: { transform: 'scale(.95)' },
  },
  variants: {
    look: {
      fill: { flex: 1, minWidth: 0 },
      soft: { paddingInline: '14px' },
      pick: { paddingInline: '14px' },
      grid: { height: '42px', borderRadius: '21px', fontSize: '14px' },
      scroll: { flexShrink: 0, paddingInline: '16px', fontSize: '14px', border: '1px solid transparent' },
    },
    selected: { true: {}, false: {} },
  },
  compoundVariants: [
    { look: 'fill', selected: true, css: { background: 'white', color: '#15161a' } },
    { look: 'fill', selected: false, css: { background: 'rgb(255 255 255 / .07)', color: '#d4d6db' } },
    { look: 'soft', selected: true, css: { background: 'rgb(255 255 255 / .16)', color: 'white' } },
    { look: 'soft', selected: false, css: { background: 'rgb(255 255 255 / .06)', color: 'soft' } },
    { look: 'pick', selected: true, css: { background: 'white', color: '#15161a' } },
    { look: 'pick', selected: false, css: { background: 'rgb(255 255 255 / .07)', color: 'text' } },
    { look: 'grid', selected: true, css: { background: 'white', color: '#15161a' } },
    { look: 'grid', selected: false, css: { background: 'rgb(255 255 255 / .07)', color: 'soft' } },
    { look: 'scroll', selected: true, css: { background: 'white', color: '#15161a' } },
    { look: 'scroll', selected: false, css: { background: 'rgb(255 255 255 / .06)', borderColor: 'rgb(255 255 255 / .1)', color: 'soft' } },
  ],
})

type ChipGroupProps<T> = {
  options: { value: T; label: string }[]
  /** The picked value, or none. */
  selected?: T
  onSelect: (value: T) => void
  look?: 'fill' | 'soft' | 'pick' | 'grid' | 'scroll'
  className?: string
}

/** A row of rounded quick picks, such as 15m, 30m and 45m. */
export function ChipGroup<T>({ options, selected, onSelect, look = 'fill', className }: ChipGroupProps<T>) {
  return (
    <div className={`${group({ look })} ${className ?? ''}`}>
      {options.map((option) => {
        const isSelected = option.value === selected
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={isSelected}
            className={chip({ look, selected: isSelected })}
            onClick={() => onSelect(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
