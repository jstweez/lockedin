import { useRef, useState } from 'react'
import { css } from 'styled-system/css'
import { formatShortDuration, formatWhenInSentence, isToday } from '../../lib/dates'
import { habitStreak, NOTE_LIMIT, type Entry, useEntries } from '../../lib/entries'
import { amountSettings, formatSaved, isTimed, roundAmount, shownHabit, toSaved, toShown } from '../../lib/habits'
import { AppIcon } from '../ui/AppIcon'
import { ConfirmSheet } from '../ui/ConfirmSheet'
import { SectionHeader } from '../ui/SectionHeader'
import { Sheet } from '../ui/Sheet'
import { SheetBar } from '../ui/SheetBar'
import type { SheetControls } from '../ui/sheetContext'
import { Stepper } from '../ui/Stepper'
import { TextArea } from '../ui/TextArea'
import { DecimalWheel } from '../ui/TimeWheel'
import { divider, habitHead, habitInfo, habitName } from './sheetStyles'
import { WhenRow } from './WhenRow'
import { WhenSheet } from './WhenSheet'

const MINUTE_STEP = 5

const head = css({ paddingTop: '22px', paddingBottom: '4px' })
const amountHeading = css({ marginTop: '18px', marginInline: '24px', paddingTop: '16px' })
const stepper = css({ marginTop: '12px', marginInline: '24px' })
const whenRow = css({ marginTop: '24px', marginInline: '24px', paddingTop: '14px' })
const note = css({ marginTop: '14px', marginInline: '24px', paddingTop: '14px' })
const noteHeading = css({ marginBottom: '8px' })

/** What deleting does to the habit's streak, if it's the only time it was logged today. */
function streakLoss(entries: Entry[], entry: Entry): string {
  if (!isToday(entry.loggedAt)) return ''
  const othersToday = entries.some(
    (other) => other.id !== entry.id && other.habit === entry.habit && isToday(other.loggedAt),
  )
  if (othersToday) return ''
  const streak = habitStreak(entries, entry.habit)
  const after = streak - 1
  // Non-breaking hyphen and space, so "3-day" and "2 days" never split across lines.
  if (after <= 0) return ` Your 1‑day streak ends.`
  return ` Your ${streak}‑day streak drops to ${after} day${after === 1 ? '' : 's'}.`
}

type EditEntrySheetProps = {
  entry: Entry
  /** Runs once the sheet has slid away. */
  onClose: () => void
}

/** Change an entry's amount, time or note, or delete it. */
export function EditEntrySheet({ entry, onClose }: EditEntrySheetProps) {
  const { entries, updateEntry, deleteEntry } = useEntries()
  const sheetRef = useRef<SheetControls>(null)
  // In the unit you see, such as kg.
  const [amount, setAmount] = useState(() => toShown(entry.habit, entry.amount))
  const [when, setWhen] = useState(entry.loggedAt)
  const [noteText, setNoteText] = useState(entry.note ?? '')
  const [pickingWhen, setPickingWhen] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const habit = shownHabit(entry.habit)
  const timed = isTimed(habit)
  const settings = amountSettings(habit)
  const step = timed ? MINUTE_STEP : settings.step

  function save() {
    // Unchanged amounts keep their exact saved value, so opening and saving doesn't round them.
    const saved = amount === toShown(entry.habit, entry.amount) ? entry.amount : toSaved(entry.habit, amount)
    updateEntry({ ...entry, amount: saved, loggedAt: when, note: noteText.trim() || undefined })
    sheetRef.current?.close()
  }

  function remove() {
    setConfirmingDelete(false)
    deleteEntry(entry.id)
    sheetRef.current?.close()
  }

  return (
    <Sheet
      ref={sheetRef}
      label="Edit entry"
      top={118}
      bottomSpace={28}
      onClose={onClose}
      header={
        <SheetBar
          title="Edit entry"
          actionLabel="Save"
          onAction={save}
          onDelete={() => setConfirmingDelete(true)}
        />
      }
    >
      <div className={`${habitHead} ${head}`}>
        <AppIcon habit={entry.habit} size={56} />
        <div>
          <p className={habitName}>{habit.name}</p>
          <p className={habitInfo}>Logged {formatWhenInSentence(entry.loggedAt)}</p>
        </div>
      </div>

      <SectionHeader variant="eyebrow" className={`${divider} ${amountHeading}`}>
        Amount
      </SectionHeader>
      {settings.wheel && !timed ? (
        <DecimalWheel
          className={stepper}
          value={amount}
          onChange={setAmount}
          min={settings.wheel.min}
          max={settings.wheel.max}
          unit={habit.unit.many}
        />
      ) : (
        <Stepper
          size="md"
          className={stepper}
          display={timed ? formatShortDuration(amount) : String(amount)}
          caption={timed ? `${MINUTE_STEP} min steps` : habit.unit.many}
          stepLabel={timed ? `${MINUTE_STEP} minutes` : undefined}
          atMin={amount <= step}
          onLess={() => setAmount((now) => Math.max(step, roundAmount(now - step)))}
          onMore={() => setAmount((now) => roundAmount(now + step))}
        />
      )}

      <WhenRow className={whenRow} date={when} onClick={() => setPickingWhen(true)} />

      <div className={`${divider} ${note}`}>
        <SectionHeader variant="eyebrow" className={noteHeading}>
          Note
        </SectionHeader>
        <TextArea label="Note" rows={3} maxLength={NOTE_LIMIT} value={noteText} onChange={setNoteText} />
      </div>

      {pickingWhen && <WhenSheet value={when} onDone={setWhen} onClose={() => setPickingWhen(false)} />}
      {confirmingDelete && (
        <ConfirmSheet
          title="Delete this entry?"
          message={`+${formatSaved(entry.habit, entry.amount)} of ${habit.name}, ${formatWhenInSentence(entry.loggedAt)}.${streakLoss(entries, entry)}`}
          confirmLabel="Delete entry"
          onConfirm={remove}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </Sheet>
  )
}
