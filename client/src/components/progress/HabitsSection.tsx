import { useMemo, useState } from 'react'
import { css, cx } from 'styled-system/css'
import { type DateRange, inRange, QUICK_RANGES, resolveRange } from '../../lib/dateRange'
import type { Entry } from '../../lib/entries'
import { heatmap, summarize, summaryLine } from '../../lib/habitStats'
import { type HabitId, shownHabit } from '../../lib/habits'
import { targetAmount, type HabitSettings } from '../../lib/userHabits'
import { ChipGroup } from '../ui/ChipGroup'
import { HabitHeatmap } from '../ui/HabitHeatmap'
import { HabitRow } from '../ui/HabitRow'
import { IconButton } from '../ui/IconButton'
import { CalendarIcon } from '../ui/icons'
import { rise } from '../ui/motion'
import { SectionHeader } from '../ui/SectionHeader'
import { SegmentedControl } from '../ui/SegmentedControl'
import { DateRangeSheet } from './DateRangeSheet'

const top = css({ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '30px', marginInline: '24px', animationDelay: '.1s' })
const titleRow = css({ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' })
const rangeLabel = css({ color: 'subtle', fontSize: '13px', whiteSpace: 'nowrap' })
const controls = css({ display: 'flex', gap: '8px' })
// Scrolls from edge to edge of the app.
const chips = css({ marginInline: '-24px' })
const list = css({ marginTop: '4px', marginInline: '24px' })
const problem = css({ marginTop: '8px', marginInline: '24px', color: 'subtle', fontSize: '14px', lineHeight: 1.5 })

type HabitsSectionProps = {
  tracked: HabitId[]
  settingsFor: (habit: HabitId) => HabitSettings
  /** Everything ever logged, newest first. */
  entries: Entry[]
  status: 'loading' | 'ready' | 'error'
}

/** Your habits on Progress, for a span of days you pick, all of them or just one. */
export function HabitsSection({ tracked, settingsFor, entries, status }: HabitsSectionProps) {
  const [range, setRange] = useState<DateRange>({ kind: 'year' })
  const [only, setOnly] = useState<HabitId | 'all'>('all')
  const [picking, setPicking] = useState(false)

  // The newest is first, so the oldest is last.
  const firstLog = entries.at(-1)?.loggedAt
  const span = useMemo(() => resolveRange(range, firstLog), [range, firstLog])
  const shown = only !== 'all' && tracked.includes(only) ? [only] : tracked
  const ready = status === 'ready'

  return (
    <>
      <section className={cx(rise, top)}>
        <div className={titleRow}>
          <SectionHeader>Your habits</SectionHeader>
          <span className={rangeLabel}>{span.label}</span>
        </div>
        <div className={controls}>
          <SegmentedControl
            look="compact"
            label="Show your habits for"
            options={QUICK_RANGES}
            selected={range.kind === 'custom' ? undefined : range.kind}
            onSelect={(kind) => setRange({ kind })}
          />
          <IconButton label="Custom date range" onClick={() => setPicking(true)}>
            <CalendarIcon />
          </IconButton>
        </div>
        {tracked.length > 1 && (
          <ChipGroup
            look="scroll"
            className={chips}
            options={[{ value: 'all' as const, label: 'All' }, ...tracked.map((habit) => ({ value: habit, label: shownHabit(habit).name }))]}
            selected={shown.length === 1 ? shown[0] : 'all'}
            onSelect={setOnly}
          />
        )}
      </section>

      {status === 'error' && <p className={problem}>Couldn't load your history. Refresh to try again.</p>}
      <ul className={list}>
        {shown.map((habit, i) => {
          const info = shownHabit(habit)
          const all = entries.filter((entry) => entry.habit === habit)
          const summary = summarize(habit, all)
          const inSpan = summarize(
            habit,
            all.filter((entry) => inRange(entry.loggedAt, span)),
          )
          const map = heatmap(habit, summary.totals, targetAmount(settingsFor(habit)), span.weeks, new Date(), {
            from: span.exact ? span.from : undefined,
            to: span.to,
          })
          return (
            <HabitRow
              key={habit}
              habit={habit}
              // A blank line until the history is in, so nothing moves when it arrives.
              detail={ready ? summaryLine(habit, inSpan, summary.activeDays ? 'Nothing logged in this range' : undefined) : '\u00a0'}
              streak={ready ? summary.streak : undefined}
              to={`/habits/${habit}`}
              style={{ animationDelay: `${0.15 + i * 0.05}s` }}
            >
              <HabitHeatmap map={map} color={info.color} label={`${info.name}, ${span.label.toLowerCase()}`} />
            </HabitRow>
          )
        })}
      </ul>

      {picking && (
        <DateRangeSheet
          current={span}
          onApply={(from, to) => setRange({ kind: 'custom', from, to })}
          onClose={() => setPicking(false)}
        />
      )}
    </>
  )
}
