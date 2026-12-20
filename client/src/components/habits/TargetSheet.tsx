import { useRef, useState } from 'react'
import { css } from 'styled-system/css'
import { formatChoice, HABITS, type HabitId, shownHabit, isTimed, roundAmount, TARGETS, targetChoices, toSaved, toShown } from '../../lib/habits'
import { targetAmount, useUserHabits } from '../../lib/userHabits'
import { AppIcon } from '../ui/AppIcon'
import { ChipGroup } from '../ui/ChipGroup'
import { SectionHeader } from '../ui/SectionHeader'
import { Sheet } from '../ui/Sheet'
import { SheetBar } from '../ui/SheetBar'
import type { SheetControls } from '../ui/sheetContext'
import { Stepper } from '../ui/Stepper'

const habitRow = css({ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '22px', paddingInline: '24px' })
const habitName = css({ fontSize: '16px', fontWeight: 600, lineHeight: 1.25 })
const summaryStyle = css({ marginTop: '2px', color: 'subtle', fontSize: '13px', lineHeight: 1.3, whiteSpace: 'nowrap' })
const label = css({ marginTop: '26px', marginInline: '24px' })
const ruled = css({ marginTop: '28px', marginInline: '24px', paddingTop: '18px', borderTop: '1px solid rgb(255 255 255 / .07)' })
const stepper = css({ marginTop: '10px', marginInline: '24px' })
const chips = css({ marginTop: '12px', marginInline: '24px' })
const note = css({ marginTop: '22px', marginInline: '24px', color: 'muted', fontSize: '13px', lineHeight: 1.5 })

/** "5 days a week, 30m a day", or "under 4h" for screen time. */
function summary(id: HabitId, days: number, shown: number): string {
  const target = TARGETS[id]
  const dayText = `${days} ${days === 1 ? 'day' : 'days'} a week`
  if (target.anyLog) return `${dayText}, 1 ${target.anyLog} a day`
  return `${dayText}, ${target.limit ? 'under ' : ''}${formatChoice(id, shown)} a day`
}

/** Change a habit's weekly target: how many days a week, and how much a day. */
export function TargetSheet({ habit, onClose }: { habit: HabitId; onClose: () => void }) {
  const { settingsFor, save } = useUserHabits()
  const settings = settingsFor(habit)
  const [days, setDays] = useState(settings.targetDays)
  // In the unit you see, such as km.
  const [amount, setAmount] = useState(() => toShown(habit, targetAmount(settings)))
  const sheetRef = useRef<SheetControls>(null)

  const info = shownHabit(habit)
  const target = TARGETS[habit]
  const choices = targetChoices(habit)
  // Your own amount stays a choice, even if it isn't one of the usual ones.
  const options = (choices.includes(amount) || target.anyLog ? choices : [...choices, amount].sort((a, b) => a - b)).map(
    (value) => ({ value, label: formatChoice(habit, value) }),
  )

  function saveTarget() {
    const saved = toSaved(habit, amount)
    // Back to the default if that's what's picked, so a better default later reaches you too.
    const isDefault = roundAmount(toShown(habit, target.amount)) === amount
    save(habit, { targetDays: days, targetAmount: target.anyLog || isDefault ? null : saved })
    sheetRef.current?.close()
  }

  return (
    <Sheet
      ref={sheetRef}
      label="Weekly target"
      top={150}
      bottomSpace={28}
      header={<SheetBar title="Weekly target" actionLabel="Save" onAction={saveTarget} />}
      onClose={onClose}
    >
      <div className={habitRow}>
        <AppIcon habit={habit} size={44} />
        <div>
          <p className={habitName}>{info.name}</p>
          <p className={summaryStyle}>{summary(habit, days, amount)}</p>
        </div>
      </div>

      <SectionHeader variant="eyebrow" className={label}>
        Days per week
      </SectionHeader>
      <Stepper
        size="md"
        captionBeside
        className={stepper}
        display={String(days)}
        caption={days === 1 ? 'day' : 'days'}
        stepLabel="1 day"
        atMin={days <= 1}
        atMax={days >= 7}
        onLess={() => setDays((now) => Math.max(1, now - 1))}
        onMore={() => setDays((now) => Math.min(7, now + 1))}
      />

      {!target.anyLog && (
        <>
          <SectionHeader variant="eyebrow" className={ruled}>
            {target.limit ? 'Stay under, per day' : 'Amount per day'}
          </SectionHeader>
          <ChipGroup look="grid" className={chips} options={options} selected={amount} onSelect={setAmount} />
        </>
      )}

      <p className={note}>
        Hitting your target on a day counts toward your Lock-in score and keeps the streak going.
        {isTimed(HABITS[habit]) || target.anyLog ? '' : ` Amounts are in ${info.unit.many}.`}
      </p>
    </Sheet>
  )
}
