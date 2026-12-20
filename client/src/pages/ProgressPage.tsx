import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { HabitRow } from '../components/ui/HabitRow'
import { IconButton } from '../components/ui/IconButton'
import { InfoIcon } from '../components/ui/icons'
import { rise } from '../components/ui/motion'
import { SectionHeader } from '../components/ui/SectionHeader'
import { habitStreak, useEntries } from '../lib/entries'
import { formatDailyTarget } from '../lib/habits'
import { targetAmount, useUserHabits } from '../lib/userHabits'

const heading = css({ marginTop: '6px', marginInline: '24px', marginBottom: '4px' })
const list = css({ marginInline: '24px' })

/** For now, your habits with their targets, each opening its own page. The score and streaks come in sprint 7. */
export function ProgressPage() {
  const { tracked, settingsFor } = useUserHabits()
  const { entries } = useEntries()

  return (
    <main>
      <TopBar
        title="Progress"
        action={
          <IconButton label="How your score works">
            <InfoIcon />
          </IconButton>
        }
      />
      {tracked.length > 0 && (
        <>
          <SectionHeader className={`${rise} ${heading}`}>Your habits</SectionHeader>
          <ul className={list}>
            {tracked.map((habit, i) => {
              const settings = settingsFor(habit)
              return (
                <HabitRow
                  key={habit}
                  habit={habit}
                  detail={`${formatDailyTarget(habit, targetAmount(settings))} · ${settings.targetDays}/wk`}
                  streak={habitStreak(entries, habit)}
                  to={`/habits/${habit}`}
                  style={{ animationDelay: `${0.05 + i * 0.05}s` }}
                />
              )
            })}
          </ul>
        </>
      )}
    </main>
  )
}
