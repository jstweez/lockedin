import { useMemo } from 'react'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { ScoreInfoButton } from '../components/progress/ScoreInfoButton'
import { ScoreSection } from '../components/progress/ScoreSection'
import { HabitHeatmap } from '../components/ui/HabitHeatmap'
import { HabitRow } from '../components/ui/HabitRow'
import { rise } from '../components/ui/motion'
import { SectionHeader } from '../components/ui/SectionHeader'
import { heatmap, summarize, summaryLine } from '../lib/habitStats'
import { shownHabit } from '../lib/habits'
import { countsTowardScore, lockInScore } from '../lib/score'
import { useHabitHistory } from '../lib/useHabitHistory'
import { targetAmount, useUserHabits } from '../lib/userHabits'

const heading = css({ marginTop: '30px', marginInline: '24px', marginBottom: '4px' })
const list = css({ marginInline: '24px' })
const problem = css({ marginTop: '8px', marginInline: '24px', color: 'subtle', fontSize: '14px', lineHeight: 1.5 })

const YEAR = 53 // weeks

/** Your Lock-in score, then your habits with their totals, streak and last 12 months, each opening its own page. */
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
      {tracked.length > 0 && (
        <>
          <SectionHeader className={`${rise} ${heading}`}>Your habits</SectionHeader>
          {status === 'error' && <p className={problem}>Couldn't load your history. Refresh to try again.</p>}
          <ul className={list}>
            {tracked.map((habit, i) => {
              const info = shownHabit(habit)
              const summary = summarize(
                habit,
                entries.filter((entry) => entry.habit === habit),
              )
              const year = heatmap(habit, summary.totals, targetAmount(settingsFor(habit)), YEAR)
              const ready = status === 'ready'
              return (
                <HabitRow
                  key={habit}
                  habit={habit}
                  // A blank line until the history is in, so nothing moves when it arrives.
                  detail={ready ? summaryLine(habit, summary) : '\u00a0'}
                  streak={ready ? summary.streak : undefined}
                  to={`/habits/${habit}`}
                  style={{ animationDelay: `${0.05 + i * 0.05}s` }}
                >
                  <HabitHeatmap map={year} color={info.color} label={`${info.name}, last 12 months`} />
                </HabitRow>
              )
            })}
          </ul>
        </>
      )}
    </main>
  )
}
