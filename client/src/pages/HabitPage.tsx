import { useCallback, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { css } from 'styled-system/css'
import { MonthBars } from '../components/habits/MonthBars'
import { TargetSheet } from '../components/habits/TargetSheet'
import { WeekProgress } from '../components/habits/WeekProgress'
import { TopBar } from '../components/layout/TopBar'
import { EditEntrySheet } from '../components/log/EditEntrySheet'
import { AppIcon } from '../components/ui/AppIcon'
import { Button } from '../components/ui/Button'
import { EntryRow } from '../components/ui/EntryRow'
import { HabitHeatmap } from '../components/ui/HabitHeatmap'
import { IconButton } from '../components/ui/IconButton'
import { PencilIcon, PlusIcon } from '../components/ui/icons'
import { rise } from '../components/ui/motion'
import { SectionHeader } from '../components/ui/SectionHeader'
import { StatRow } from '../components/ui/StatRow'
import { StreakPill } from '../components/ui/StreakPill'
import { TextButton } from '../components/ui/TextLink'
import { formatDuration, formatShortDate, formatShortDuration, weekdayLetters } from '../lib/dates'
import type { Entry } from '../lib/entries'
import { heatmap, monthTotals, summarize, thisWeek } from '../lib/habitStats'
import { formatDailyTarget, formatSaved, HABITS, type HabitId, isTimed, roundAmount, shownHabit, toShown } from '../lib/habits'
import { useOpenLog } from '../lib/log'
import { useHabitHistory } from '../lib/useHabitHistory'
import { targetAmount, useUserHabits } from '../lib/userHabits'

const hero = css({ marginTop: '6px', marginInline: '24px', display: 'flex', alignItems: 'center', gap: '16px' })
const heroText = css({ minWidth: 0 })
const name = css({ fontFamily: 'serif', fontSize: '32px', fontWeight: 500, lineHeight: 1.1, whiteSpace: 'nowrap' })
const meta = css({ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'subtle', fontSize: '13px', whiteSpace: 'nowrap' })
const stats = css({ marginTop: '30px', marginInline: '24px', animationDelay: '.05s' })
const section = css({ marginTop: '34px', marginInline: '24px' })
const titleRow = css({ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '12px' })
const aside = css({ color: 'subtle', fontSize: '13px' })
const weekLine = css({ marginTop: '-6px', marginBottom: '14px', color: 'subtle', fontSize: '14px', whiteSpace: 'nowrap' })
const weekCount = css({ color: 'white', fontWeight: 700 })
const recentList = css({ marginTop: '-6px' })
const seeAll = css({ paddingTop: '14px', borderTop: '1px solid rgb(255 255 255 / .07)' })
const logWrap = css({ paddingTop: '30px', paddingInline: '20px', paddingBottom: '44px' })
const empty = css({ color: 'muted', fontSize: '14px', lineHeight: 1.5 })

const RECENT = 4

/** One habit's page: totals, this week against the target, 6 months of days, months of the year and recent entries. */
export function HabitPage() {
  const { habit } = useParams()
  if (!habit || !(habit in HABITS)) return <Navigate to="/progress" replace />
  return <HabitDetail key={habit} habit={habit as HabitId} />
}

function HabitDetail({ habit }: { habit: HabitId }) {
  const { entries, status } = useHabitHistory(habit)
  const { settingsFor } = useUserHabits()
  const openLog = useOpenLog()
  const [editingTarget, setEditingTarget] = useState(false)
  const [editing, setEditing] = useState<Entry | null>(null)
  const [showAll, setShowAll] = useState(false)
  const closeEdit = useCallback(() => setEditing(null), [])

  const info = shownHabit(habit)
  const settings = settingsFor(habit)
  const target = targetAmount(settings)
  const summary = summarize(habit, entries)
  const week = thisWeek(habit, summary.totals, target, weekdayLetters())
  const hit = week.filter((day) => day.state === 'hit').length
  const months = heatmap(habit, summary.totals, target)
  const [now] = useState(() => new Date())
  const byMonth = monthTotals(habit, summary.totals, now.getFullYear())
  const timed = isTimed(HABITS[habit])

  const shownEntries = showAll ? entries : entries.slice(0, RECENT)

  return (
    <main>
      <TopBar
        title=""
        backTo="/progress"
        action={
          <IconButton label="Edit target" onClick={() => setEditingTarget(true)}>
            <PencilIcon />
          </IconButton>
        }
      />

      <section className={`${rise} ${hero}`}>
        <AppIcon habit={habit} size={72} />
        <div className={heroText}>
          <h1 className={name}>{info.name}</h1>
          <p className={meta}>
            <StreakPill days={summary.streak} />
            {summary.since ? `Since ${formatShortDate(summary.since)}` : 'Nothing logged yet'}
          </p>
        </div>
      </section>

      <StatRow
        className={`${rise} ${stats}`}
        dim={status !== 'ready' || summary.activeDays === 0}
        fit
        stats={[
          { label: habit === 'weight' ? 'Latest' : 'Total', value: formatTotal(habit, summary.total) },
          { label: 'Daily avg', value: formatAverage(habit, summary.dailyAverage) },
          { label: 'Best streak', value: `${summary.best} ${summary.best === 1 ? 'day' : 'days'}` },
        ]}
      />

      <section className={`${rise} ${section}`} style={{ animationDelay: '.08s' }}>
        <div className={titleRow}>
          <SectionHeader>This week</SectionHeader>
          <TextButton tone="soft" onClick={() => setEditingTarget(true)}>
            Edit target
          </TextButton>
        </div>
        <p className={weekLine}>
          <span className={weekCount}>
            {hit} of {settings.targetDays} {settings.targetDays === 1 ? 'day' : 'days'}
          </span>{' '}
          · target {formatDailyTarget(habit, target)}
        </p>
        <WeekProgress week={week} hit={hit} targetDays={settings.targetDays} color={info.color} />
      </section>

      <section className={`${rise} ${section}`} style={{ animationDelay: '.1s' }}>
        <div className={titleRow}>
          <SectionHeader>Last 6 months</SectionHeader>
          <span className={aside}>
            {months.activeDays} active {months.activeDays === 1 ? 'day' : 'days'}
          </span>
        </div>
        <HabitHeatmap
          cells={months.cells}
          monthLabels={months.months}
          color={info.color}
          label={`${info.name}, last 6 months`}
        />
      </section>

      <section className={`${rise} ${section}`} style={{ animationDelay: '.12s' }}>
        <div className={titleRow}>
          <SectionHeader>{monthsTitle(habit)}</SectionHeader>
          <span className={aside}>{now.getFullYear()}</span>
        </div>
        <MonthBars
          values={byMonth.map((value) => (timed ? value / 60 : toShown(habit, value)))}
          format={(value) => String(roundShort(value))}
          currentMonth={now.getMonth()}
          color={info.color}
        />
      </section>

      <section className={`${rise} ${section}`} style={{ animationDelay: '.14s' }}>
        <SectionHeader className={titleRow}>Recent</SectionHeader>
        {entries.length === 0 ? (
          <p className={empty}>{status === 'loading' ? 'Loading…' : `Nothing logged for ${info.name.toLowerCase()} yet.`}</p>
        ) : (
          <ul className={recentList}>
            {shownEntries.map((entry, i) => (
              <EntryRow
                key={entry.id}
                variant="history"
                entry={entry}
                style={{ animationDelay: `${0.16 + Math.min(i, 8) * 0.05}s` }}
                onClick={() => setEditing(entry)}
              />
            ))}
          </ul>
        )}
        {!showAll && entries.length > RECENT && (
          <div className={seeAll}>
            <TextButton tone="soft" onClick={() => setShowAll(true)}>
              See all {entries.length} entries
            </TextButton>
          </div>
        )}
      </section>

      <div className={logWrap}>
        <Button onClick={() => openLog(habit)}>
          <PlusIcon />
          Log {info.name}
        </Button>
      </div>

      {editingTarget && <TargetSheet habit={habit} onClose={() => setEditingTarget(false)} />}
      {editing && <EditEntrySheet key={editing.id} entry={editing} onClose={closeEdit} />}
    </main>
  )
}

/** One decimal while it's small, then whole numbers: 2.5, then 161. */
function roundShort(value: number): number {
  return value >= 10 ? Math.round(value) : Math.round(value * 10) / 10
}

/** Total time in hours once it's over an hour, such as "2.5 hrs" or "161 hrs", otherwise like "45 min" or "412 games". */
function formatTotal(habit: HabitId, total: number): string {
  if (!isTimed(HABITS[habit])) return formatSaved(habit, roundAmount(total))
  if (total < 60) return formatDuration(Math.round(total))
  const hours = roundShort(total / 60)
  return `${hours} ${hours === 1 ? 'hr' : 'hrs'}`
}

/** A day's average, such as "1h 15m" or "12.5". The total next to it already says the unit. */
function formatAverage(habit: HabitId, average: number): string {
  if (isTimed(HABITS[habit])) return formatShortDuration(Math.round(average))
  return String(toShown(habit, roundAmount(average)))
}

/** The title over the months chart, such as "Hours by month" or "Pages by month". */
function monthsTitle(habit: HabitId): string {
  if (isTimed(HABITS[habit]) || habit === 'sleep') return 'Hours by month'
  if (habit === 'run') return 'Distance by month'
  if (habit === 'weight') return 'Weight by month'
  const unit = HABITS[habit].unit.many
  return `${unit[0].toUpperCase()}${unit.slice(1)} by month`
}
