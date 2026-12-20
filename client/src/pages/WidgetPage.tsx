import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { css } from 'styled-system/css'
import { TargetSheet } from '../components/habits/TargetSheet'
import { TopBar } from '../components/layout/TopBar'
import { AppIcon } from '../components/ui/AppIcon'
import { Button } from '../components/ui/Button'
import { ConfirmSheet } from '../components/ui/ConfirmSheet'
import { ListRow } from '../components/ui/ListRow'
import { MiniStepper } from '../components/ui/MiniStepper'
import { SectionHeader } from '../components/ui/SectionHeader'
import { habitStreak, useEntries } from '../lib/entries'
import { useGoBack } from '../lib/goBack'
import { formatTargetAmount, HABITS, type HabitId, shownHabit, TARGETS } from '../lib/habits'
import { targetAmount, useUserHabits } from '../lib/userHabits'

const hero = css({ marginInline: '22px', display: 'flex', alignItems: 'center', gap: '16px' })
const name = css({ fontFamily: 'serif', fontSize: '32px', fontWeight: 500, lineHeight: 1.2 })
const sub = css({ marginTop: '2px', color: 'muted', fontSize: '14px', whiteSpace: 'nowrap' })
const groupLabel = css({ marginTop: '30px', marginInline: '22px', marginBottom: '4px' })
const group = css({ marginInline: '22px' })
const action = css({ marginTop: '30px', marginInline: '22px' })
const caption = css({ marginTop: '8px', marginInline: '22px', color: '#7d8089', fontSize: '12px', lineHeight: 1.45, textAlign: 'center' })

/** One habit's settings: its weekly target, and adding or removing it. */
export function WidgetPage() {
  const { habit } = useParams()
  if (!habit || !(habit in HABITS)) return <Navigate to="/settings/widgets" replace />
  return <WidgetSettings key={habit} habit={habit as HabitId} />
}

function WidgetSettings({ habit }: { habit: HabitId }) {
  const goBack = useGoBack()
  const { entries } = useEntries()
  const { settingsFor, save } = useUserHabits()
  const [editingTarget, setEditingTarget] = useState(false)
  const [confirmingRemove, setConfirmingRemove] = useState(false)

  const info = shownHabit(habit)
  const settings = settingsFor(habit)
  const streak = habitStreak(entries, habit)

  return (
    <main>
      <TopBar title="" backTo="/settings/widgets" />

      <section className={hero}>
        <AppIcon habit={habit} size={72} />
        <div>
          <h1 className={name}>{info.name}</h1>
          <p className={sub}>
            {settings.active ? (streak > 0 ? `${streak}-day streak` : 'Tracking') : 'Not on your list'}
          </p>
        </div>
      </section>

      <SectionHeader variant="eyebrow" className={groupLabel}>
        Target
      </SectionHeader>
      <section className={group}>
        <ListRow
          label="Days per week"
          control={
            <MiniStepper
              value={settings.targetDays}
              suffix="/wk"
              noun="days"
              min={1}
              max={7}
              onChange={(targetDays) => save(habit, { targetDays })}
            />
          }
        />
        {!TARGETS[habit].anyLog && (
          <ListRow
            label="Amount per day"
            value={formatTargetAmount(habit, targetAmount(settings))}
            onClick={() => setEditingTarget(true)}
          />
        )}
      </section>

      {settings.active ? (
        <>
          <div className={action}>
            <Button variant="danger" onClick={() => setConfirmingRemove(true)}>
              Remove widget
            </Button>
          </div>
          <p className={caption}>Your past {info.name.toLowerCase()} logs stay in your history.</p>
        </>
      ) : (
        <div className={action}>
          <Button variant="secondary" onClick={() => save(habit, { active: true })}>
            Add widget
          </Button>
        </div>
      )}

      {editingTarget && <TargetSheet habit={habit} onClose={() => setEditingTarget(false)} />}
      {confirmingRemove && (
        <ConfirmSheet
          title={`Remove ${info.name}?`}
          message={`It leaves Today and the Log sheet. Your past ${info.name.toLowerCase()} logs stay in your history, and you can add it back any time.`}
          confirmLabel="Remove widget"
          onConfirm={() => {
            save(habit, { active: false })
            goBack('/settings/widgets')
          }}
          onCancel={() => setConfirmingRemove(false)}
        />
      )}
    </main>
  )
}
