import { useMemo } from 'react'
import { TopBar } from '../components/layout/TopBar'
import { HabitsSection } from '../components/progress/HabitsSection'
import { ScoreInfoButton } from '../components/progress/ScoreInfoButton'
import { ScoreSection } from '../components/progress/ScoreSection'
import { countsTowardScore, lockInScore } from '../lib/score'
import { useHabitHistory } from '../lib/useHabitHistory'
import { targetAmount, useUserHabits } from '../lib/userHabits'

/** Your Lock-in score, then your habits for the days you pick, each opening its own page. */
export function ProgressPage() {
  const habits = useUserHabits()
  const { tracked, settingsFor } = habits
  const { entries, status } = useHabitHistory()
  const scored = useMemo(
    () =>
      habits.tracked.filter(countsTowardScore).map((habit) => {
        const settings = habits.settingsFor(habit)
        return { habit, targetDays: settings.targetDays, targetAmount: targetAmount(settings) }
      }),
    [habits],
  )
  const result = useMemo(() => lockInScore(scored, entries), [scored, entries])

  return (
    <main>
      <TopBar title="Progress" action={<ScoreInfoButton score={result.score} />} />
      {scored.length > 0 && status !== 'error' && (
        <ScoreSection result={result} loading={status === 'loading'} />
      )}
      {tracked.length > 0 && <HabitsSection tracked={tracked} settingsFor={settingsFor} entries={entries} status={status} />}
    </main>
  )
}
