import { useRef } from 'react'
import { css } from 'styled-system/css'
import { dayWeight, DAYS_TO_UNLOCK, WEIGHTS, WINDOW, zoneFor, ZONES, zoneRange } from '../../lib/score'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { CloseIcon } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { Sheet } from '../ui/Sheet'
import type { SheetControls } from '../ui/sheetContext'

const closeRow = css({ display: 'flex', justifyContent: 'flex-end', paddingTop: '6px', paddingInline: '20px' })
const body = css({ paddingInline: '24px' })
const intro = css({ marginTop: '8px', color: 'subtle', fontSize: '15px', lineHeight: 1.5, textWrap: 'pretty' })
const firstLabel = css({ marginTop: '26px', marginBottom: '4px' })
const label = css({ marginTop: '30px' })

const row = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  paddingBlock: '11px',
  whiteSpace: 'nowrap',
  '& + &': { borderTop: '1px solid rgb(255 255 255 / .07)' },
})
const dot = css({ width: '11px', height: '11px', borderRadius: '6px', flexShrink: 0 })
const zoneName = css({ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', color: 'soft', fontSize: '15px', fontWeight: 500, lineHeight: 1.2 })
const yourZone = css({ color: 'white', fontWeight: 700 })
const you = css({ paddingBlock: '3px', paddingInline: '7px', borderRadius: '9px', color: '#15161a', fontSize: '11px', fontWeight: 700, lineHeight: 1 })
const range = css({ color: 'muted', fontSize: '13px', fontVariantNumeric: 'tabular-nums' })

const split = css({ display: 'flex', gap: '3px', height: '10px', marginTop: '14px', marginBottom: '6px' })
const splitPart = css({ borderRadius: '5px' })
const partText = css({ flex: 1, minWidth: 0 })
const partName = css({ fontSize: '15px', fontWeight: 600, lineHeight: 1.2 })
const partDetail = css({ marginTop: '3px', color: 'subtle', fontSize: '13px', lineHeight: 1.3 })
const percent = css({ fontSize: '17px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' })

const bars = css({ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '70px', marginTop: '14px' })
const bar = css({ flex: 1, borderRadius: '3px' })
const barEnds = css({ display: 'flex', justifyContent: 'space-between', marginTop: '8px', color: 'muted', fontSize: '11px' })
const note = css({ marginTop: '10px', color: 'subtle', fontSize: '13px', lineHeight: 1.5, textWrap: 'pretty' })

const unlock = css({ marginTop: '24px', color: 'muted', fontSize: '13px', lineHeight: 1.5, textWrap: 'pretty' })

const PARTS = [
  { name: 'Consistency', detail: "Days you hit a habit's target", percent: WEIGHTS.consistency, color: '#5b8def' },
  { name: 'Active streaks', detail: 'Habits still going, rest days included', percent: WEIGHTS.streaks, color: '#f28c28' },
  { name: 'Weekly targets', detail: "Weekly goals you've met", percent: WEIGHTS.targets, color: '#8fd14f' },
]
// How much each of the last 30 days counts, oldest first.
const DAY_WEIGHTS = Array.from({ length: WINDOW }, (_, i) => dayWeight(WINDOW - 1 - i))

type ScoreInfoSheetProps = {
  /** Your score now, or null while it's locked or still loading. */
  score: number | null
  onClose: () => void
}

/** How the Lock-in score works: its zones, what it's made of, and which days count most. */
export function ScoreInfoSheet({ score, onClose }: ScoreInfoSheetProps) {
  const sheetRef = useRef<SheetControls>(null)
  const close = () => sheetRef.current?.close()

  return (
    <Sheet
      ref={sheetRef}
      label="How your score works"
      top={80}
      bottomSpace={28}
      header={
        <div className={closeRow}>
          <IconButton label="Close" size="sm" onClick={close}>
            <CloseIcon />
          </IconButton>
        </div>
      }
      footer={<Button onClick={close}>Got it</Button>}
      onClose={onClose}
    >
      <div className={body}>
        <SectionHeader variant="display">How your score works</SectionHeader>
        <p className={intro}>
          A number from 0 to 1000 that shows how consistent you've been over the last {WINDOW} days.
        </p>

        <SectionHeader variant="eyebrow" className={firstLabel}>
          Zones
        </SectionHeader>
        <ul>
          {ZONES.map((zone, i) => {
            const isYours = score !== null && zoneFor(score) === zone
            const [from, to] = zoneRange(i)
            return (
              <li key={zone.name} className={row}>
                <span className={dot} style={{ background: zone.color, boxShadow: `0 0 10px ${zone.color}66` }} />
                <span className={`${zoneName} ${isYours ? yourZone : ''}`}>
                  {zone.name}
                  {isYours && (
                    <span className={you} style={{ background: zone.color }}>
                      You · {score}
                    </span>
                  )}
                </span>
                <span className={range}>
                  {from} – {to}
                </span>
              </li>
            )
          })}
        </ul>

        <SectionHeader variant="eyebrow" className={label}>
          How it's calculated
        </SectionHeader>
        <div className={split} aria-hidden>
          {PARTS.map((part) => (
            <span key={part.name} className={splitPart} style={{ flex: part.percent, background: part.color }} />
          ))}
        </div>
        <ul>
          {PARTS.map((part) => (
            <li key={part.name} className={row}>
              <span className={dot} style={{ background: part.color }} />
              <div className={partText}>
                <p className={partName}>{part.name}</p>
                <p className={partDetail}>{part.detail}</p>
              </div>
              <span className={percent}>{part.percent}%</span>
            </li>
          ))}
        </ul>

        <SectionHeader variant="eyebrow" className={label}>
          Recent days count more
        </SectionHeader>
        <div className={bars} role="img" aria-label={`How much each of the last ${WINDOW} days counts, rising toward today`}>
          {DAY_WEIGHTS.map((weight, i) => (
            <span key={i} className={bar} style={{ height: `${weight * 100}%`, background: `rgb(255 255 255 / ${weight * 0.9})` }} />
          ))}
        </div>
        <div className={barEnds} aria-hidden>
          <span>{WINDOW} days ago</span>
          <span>Today</span>
        </div>
        <p className={note}>One missed day barely moves it. A missed week does.</p>

        {score === null && (
          <p className={unlock}>New here? Your score unlocks after {DAYS_TO_UNLOCK} days of logging.</p>
        )}
      </div>
    </Sheet>
  )
}
