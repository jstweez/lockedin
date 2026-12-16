import { useEffect, useRef } from 'react'
import { css, cva } from 'styled-system/css'
import { HABITS, type HabitId } from '../../lib/habits'
import { AppIcon } from './AppIcon'
import { PlusIcon } from './icons'

const row = css({
  // So each icon's offsetLeft is measured from the start of the row.
  position: 'relative',
  display: 'flex',
  gap: '10px',
  overflowX: 'auto',
  paddingTop: '2px',
  paddingInline: '20px',
  paddingBottom: '6px',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
})

const item = css({
  flexShrink: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '7px',
  width: '60px',
  paddingTop: '6px',
  color: 'muted',
  fontSize: '12px',
  fontWeight: 600,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  '&[aria-pressed=false]': { _hover: { color: 'soft' } },
  _active: { transform: 'scale(.95)' },
  _pressed: { color: 'white' },
})

// Holds the icon, so the white ring can sit around it.
const iconWrap = cva({
  base: {
    display: 'flex',
    borderRadius: '15px',
    opacity: 0.55,
    transition: 'box-shadow .2s, opacity .2s',
    // Brightens a little under the mouse, before it's picked.
    '[aria-pressed=false]:hover > &': { opacity: 0.8 },
  },
  variants: {
    selected: {
      // A gap the color of the sheet, then the white ring.
      true: { opacity: 1, boxShadow: '0 0 0 2.5px #1f2024, 0 0 0 4.5px white' },
    },
  },
})

const moreTile = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '50px',
  height: '50px',
  borderRadius: '15px',
  border: '1.5px dashed rgb(255 255 255 / .22)',
  color: 'soft',
  transition: 'border-color .2s',
  'button:hover > &': { borderColor: 'rgb(255 255 255 / .4)' },
})

type HabitPickerProps = {
  habits: HabitId[]
  selected: HabitId
  onSelect: (habit: HabitId) => void
}

/** A sideways row of habit icons to pick from, with a ring around the one picked. */
export function HabitPicker({ habits, selected, onSelect }: HabitPickerProps) {
  const rowRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLButtonElement>(null)

  // If the sheet opens on a habit that's off to the right, scroll the row to it.
  // Only when it opens: picking another habit leaves the row where you put it.
  useEffect(() => {
    const row = rowRef.current
    const picked = selectedRef.current
    if (!row || !picked) return
    if (picked.offsetLeft + picked.offsetWidth > row.clientWidth) row.scrollLeft = picked.offsetLeft - 20
  }, [])

  return (
    <div ref={rowRef} className={row}>
      {habits.map((id) => {
        const habit = HABITS[id]
        const isSelected = id === selected
        return (
          <button
            key={id}
            ref={isSelected ? selectedRef : undefined}
            type="button"
            aria-pressed={isSelected}
            className={item}
            onClick={() => onSelect(id)}
          >
            <span className={iconWrap({ selected: isSelected })}>
              <AppIcon habit={id} size={50} />
            </span>
            {habit.shortName ?? habit.name}
          </button>
        )
      })}
      {/* Opens Widgets to add another habit, once that page is built in sprint 6. */}
      <button type="button" className={item}>
        <span className={moreTile}>
          <PlusIcon />
        </span>
        More
      </button>
    </div>
  )
}
