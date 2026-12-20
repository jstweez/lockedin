import { useState } from 'react'
import { css } from 'styled-system/css'
import { TargetSheet } from '../components/habits/TargetSheet'
import { TopBar } from '../components/layout/TopBar'
import { AppIcon } from '../components/ui/AppIcon'
import { MiniStepper } from '../components/ui/MiniStepper'
import { pressable } from '../components/ui/motion'
import { formatDailyTarget, type HabitId, shownHabit } from '../lib/habits'
import { targetAmount, useUserHabits } from '../lib/userHabits'

const intro = css({ marginInline: '22px', color: 'subtle', fontSize: '15px', lineHeight: 1.5 })
const list = css({ marginTop: '14px', marginInline: '22px' })
const item = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  paddingBlock: '16px',
  '& + &': { boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .07)' },
})
const top = css({ display: 'flex', alignItems: 'center', gap: '12px' })
const nameButton = css({ flex: 1, minWidth: 0, textAlign: 'left' })
const nameStyle = css({ display: 'block', fontSize: '16px', fontWeight: 600, lineHeight: 1.25, whiteSpace: 'nowrap' })
const amountStyle = css({ display: 'block', color: 'muted', fontSize: '13px', lineHeight: 1.3, whiteSpace: 'nowrap' })
const dots = css({ display: 'flex', gap: '4px', paddingLeft: '52px' })
const dot = css({ flex: 1, height: '6px', borderRadius: '3px', transition: 'background .2s' })
const footnote = css({ marginTop: '8px', marginInline: '22px', color: '#7d8089', fontSize: '12px', lineHeight: 1.45 })
const nothing = css({ marginTop: '24px', marginInline: '22px', color: 'muted', fontSize: '15px' })

/** Days a week for each habit you track, with the daily amount a tap away. */
export function TargetsPage() {
  const { tracked, settingsFor, save } = useUserHabits()
  const [editing, setEditing] = useState<HabitId | null>(null)

  return (
    <main>
      <TopBar title="Weekly targets" backTo="/settings" />
      <p className={intro}>
        How many days a week you want to hit each habit. Your Lock-in score counts days you hit these.
      </p>

      {tracked.length === 0 && <p className={nothing}>Add a widget first, then set its target here.</p>}

      <section className={list}>
        {tracked.map((habit) => {
          const settings = settingsFor(habit)
          const info = shownHabit(habit)
          return (
            <div key={habit} className={item}>
              <div className={top}>
                <AppIcon habit={habit} size={40} />
                <button type="button" className={`${nameButton} ${pressable}`} onClick={() => setEditing(habit)}>
                  <span className={nameStyle}>{info.name}</span>
                  <span className={amountStyle}>{formatDailyTarget(habit, targetAmount(settings))}</span>
                </button>
                <MiniStepper
                  look="split"
                  value={settings.targetDays}
                  suffix="/wk"
                  noun="days"
                  min={1}
                  max={7}
                  onChange={(targetDays) => save(habit, { targetDays })}
                />
              </div>
              <div className={dots} aria-hidden>
                {Array.from({ length: 7 }, (_, i) => (
                  <span
                    key={i}
                    className={dot}
                    style={{ background: i < settings.targetDays ? info.color : 'rgb(255 255 255 / .09)' }}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </section>
      {tracked.length > 0 && <p className={footnote}>Tap a habit to change its daily amount.</p>}

      {editing && <TargetSheet habit={editing} onClose={() => setEditing(null)} />}
    </main>
  )
}
