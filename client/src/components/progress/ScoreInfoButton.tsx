import { useState } from 'react'
import { IconButton } from '../ui/IconButton'
import { InfoIcon } from '../ui/icons'
import { ScoreInfoSheet } from './ScoreInfoSheet'

/** Opens "How your score works". It keeps track of that itself, so the page isn't redrawn while the sheet moves. */
export function ScoreInfoButton({ score }: { score: number | null }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <IconButton label="How your score works" onClick={() => setOpen(true)}>
        <InfoIcon />
      </IconButton>
      {open && <ScoreInfoSheet score={score} onClose={() => setOpen(false)} />}
    </>
  )
}
