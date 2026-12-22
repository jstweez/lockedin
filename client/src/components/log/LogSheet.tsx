import { useRef, useState } from 'react'
import { css } from 'styled-system/css'
import { formatDuration } from '../../lib/dates'
import { habitStreak, lastLogged, NOTE_LIMIT, type Entry, useEntries } from '../../lib/entries'
import { newId } from '../../lib/ids'
import { amountSettings, formatAmount, type HabitId, isTimed, roundAmount, shownHabit, toSaved } from '../../lib/habits'
import { useUserHabits } from '../../lib/userHabits'
import { AppIcon } from '../ui/AppIcon'
import { ChipGroup } from '../ui/ChipGroup'
import { HabitPicker } from '../ui/HabitPicker'
import { CameraIcon } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { Sheet } from '../ui/Sheet'
import { SheetBar } from '../ui/SheetBar'
import type { SheetControls } from '../ui/sheetContext'
import { Stepper } from '../ui/Stepper'
import { TextArea } from '../ui/TextArea'
import { DecimalWheel, DurationWheel } from '../ui/TimeWheel'
import { divider, habitHead, habitInfo, habitName, popIn } from './sheetStyles'
import { WhenRow } from './WhenRow'
import { WhenSheet } from './WhenSheet'

const QUICK_MINUTES = [
  { value: 15, label: '15m' },
  { value: 30, label: '30m' },
  { value: 45, label: '45m' },
  { value: 60, label: '1h' },
  { value: 90, label: '1.5h' },
  { value: 120, label: '2h' },
]

const head = css({ paddingTop: '26px', paddingBottom: '4px' })
const streakText = css({ fontWeight: 600 })
const recentHeading = css({ marginTop: '28px', marginInline: '24px', marginBottom: '10px' })

const amountHeader = css({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  marginTop: '22px',
  marginInline: '24px',
  paddingTop: '22px',
})
const summary = css({ fontSize: '15px', fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' })

const swapIn = css({ animation: 'rise .35s token(easings.smooth) backwards' })
const wheel = css({ marginTop: '6px', marginInline: '24px' })
const wheelChips = css({ marginTop: '14px', marginInline: '24px' })
const stepper = css({ marginTop: '18px', marginInline: '24px' })
const stepperChips = css({ marginTop: '30px', marginInline: '24px' })
const whenRow = css({ marginTop: '26px', marginInline: '24px', paddingTop: '18px' })

const note = css({ marginTop: '20px', marginInline: '24px', paddingTop: '20px' })
const noteHeader = css({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' })
const optional = css({ color: 'faint', fontSize: '12px', lineHeight: 1.2 })

const tool = css({
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  height: '30px',
  paddingInline: '10px',
  borderRadius: '15px',
  background: 'rgb(255 255 255 / .08)',
  color: 'soft',
  fontSize: '12px',
  fontWeight: 600,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(1.15)' },
  _active: { transform: 'scale(.95)' },
})

type LogSheetProps = {
  /** The habit to start on, such as from Quick start. Otherwise the most recent one. */
  habit?: HabitId
  onLogged: (entry: Entry) => void
  onClose: () => void
}

/** Log an activity: pick a habit, how much, when, and an optional note. */
export function LogSheet({ habit: startHabit, onLogged, onClose }: LogSheetProps) {
  const { entries, history } = useEntries()
  const { tracked } = useUserHabits()
  // Your habits, the ones logged most recently first. Fixed while the sheet is open, so they don't jump around.
  const [habits] = useState(() => recentFirst(tracked, entries, startHabit))
  const [habitId, setHabitId] = useState<HabitId>(startHabit ?? habits[0] ?? 'code')
  const [minutes, setMinutes] = useState(45)
  // In the unit you see, such as kg.
  const [count, setCount] = useState(() => amountSettings(shownHabit(habitId)).start)
  const [when, setWhen] = useState<Date | null>(null) // null means right now
  const [openedAt] = useState(() => new Date())
  const [noteText, setNoteText] = useState('')
  const [pickingWhen, setPickingWhen] = useState(false)
  const sheetRef = useRef<SheetControls>(null)

  const habit = shownHabit(habitId)
  const timed = isTimed(habit)
  const settings = amountSettings(habit)
  const amount = timed ? minutes : count

  const streak = habitStreak(history, habitId)
  const lastTime = lastLogged(entries, habitId)
  let status = lastTime ? 'Not today yet' : 'Not started'
  if (streak > 0) status = `${streak}-day streak`
  const last = lastTime ? `Last: ${lastTime}` : 'Nothing logged this week'

  function pickHabit(id: HabitId) {
    setHabitId(id)
    setCount(amountSettings(shownHabit(id)).start)
  }

  function log() {
    onLogged({
      id: newId(),
      habit: habitId,
      // Saved in lb and mi, whatever unit you see.
      amount: timed ? minutes : toSaved(habitId, count),
      note: noteText.trim() || undefined,
      loggedAt: when ?? new Date(),
    })
    // Slides away underneath the Logged screen as it fades in.
    sheetRef.current?.close()
  }

  return (
    <Sheet
      label="Log an activity"
      top={96}
      bottomSpace={34}
      onClose={onClose}
      ref={sheetRef}
      header={<SheetBar title="Log activity" actionLabel="Log" onAction={log} actionDisabled={amount <= 0} />}
    >
      <div className={`${habitHead} ${head}`}>
        {/* A new key replays the bounce each time the habit changes. */}
        <span key={habitId} className={popIn}>
          <AppIcon habit={habitId} size={56} />
        </span>
        <div>
          <p className={habitName}>{habit.name}</p>
          <p className={habitInfo}>
            <span className={streakText} style={{ color: habit.color }}>
              {status}
            </span>{' '}
            · {last}
          </p>
        </div>
      </div>

      <SectionHeader variant="eyebrow" className={recentHeading}>
        Recent
      </SectionHeader>
      <HabitPicker habits={habits} selected={habitId} onSelect={pickHabit} />

      <div className={`${divider} ${amountHeader}`}>
        <SectionHeader variant="eyebrow">Amount</SectionHeader>
        <span className={summary} style={{ color: habit.color }}>
          {timed ? formatDuration(minutes) : formatAmount(habit, count)}
        </span>
      </div>

      {/* Keyed by the habit, so switching habits brings the new amount in. */}
      <div key={habitId} className={swapIn}>
        {timed ? (
          <>
            <DurationWheel className={wheel} minutes={minutes} onChange={setMinutes} />
            <ChipGroup className={wheelChips} options={QUICK_MINUTES} selected={minutes} onSelect={setMinutes} />
          </>
        ) : settings.wheel ? (
          <>
            <DecimalWheel
              className={wheel}
              value={count}
              onChange={setCount}
              min={settings.wheel.min}
              max={settings.wheel.max}
              unit={habit.unit.many}
            />
            <ChipGroup
              className={wheelChips}
              options={settings.quick.map((value) => ({ value, label: String(value) }))}
              selected={count}
              onSelect={setCount}
            />
          </>
        ) : (
          <>
            <Stepper
              className={stepper}
              display={String(count)}
              caption={habit.unit.many}
              atMin={count <= 0}
              onLess={() => setCount((now) => Math.max(0, roundAmount(now - settings.step)))}
              onMore={() => setCount((now) => roundAmount(now + settings.step))}
            />
            <ChipGroup
              className={stepperChips}
              options={settings.quick.map((value) => ({ value, label: String(value) }))}
              selected={count}
              onSelect={setCount}
            />
          </>
        )}
      </div>

      <WhenRow className={whenRow} date={when ?? openedAt} onClick={() => setPickingWhen(true)} />

      <div className={`${divider} ${note}`}>
        <div className={noteHeader}>
          <SectionHeader variant="eyebrow">Note</SectionHeader>
          <span className={optional}>Optional</span>
        </div>
        <TextArea
          label="Note"
          placeholder="What did you work on? e.g. Drizzle schema, chapter 4"
          value={noteText}
          onChange={setNoteText}
          maxLength={NOTE_LIMIT}
          showCount
          tools={
            // Photos and tags come later; the buttons are here so the sheet matches the board.
            <>
              <button type="button" className={tool}>
                <CameraIcon />
                Photo
              </button>
              <button type="button" className={tool}>
                # Tag
              </button>
            </>
          }
        />
      </div>

      {pickingWhen && (
        <WhenSheet value={when ?? openedAt} onDone={setWhen} onClose={() => setPickingWhen(false)} />
      )}
    </Sheet>
  )
}

/** The habits you track, the ones logged most recently first, then the rest in your order. */
function recentFirst(tracked: HabitId[], entries: Entry[], start?: HabitId): HabitId[] {
  const lastLogged = new Map<HabitId, number>()
  for (const entry of entries) {
    lastLogged.set(entry.habit, Math.max(lastLogged.get(entry.habit) ?? 0, entry.loggedAt.getTime()))
  }
  const sorted = [...tracked].sort((a, b) => (lastLogged.get(b) ?? 0) - (lastLogged.get(a) ?? 0))
  // Opened from a habit you don't track anymore, such as its page: it's still there to log.
  return start && !sorted.includes(start) ? [start, ...sorted] : sorted
}
