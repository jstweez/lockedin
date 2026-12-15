import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { EmptyToday } from '../components/today/EmptyToday'
import { EntryRow } from '../components/ui/EntryRow'
import { FloatingActionButton } from '../components/ui/FloatingActionButton'
import { IconButton } from '../components/ui/IconButton'
import { BellIcon, FlameIcon } from '../components/ui/icons'
import { SectionHeader } from '../components/ui/SectionHeader'
import { StatRow } from '../components/ui/StatRow'
import { formatDay, formatMinutes } from '../lib/dates'
import { HABITS } from '../lib/habits'
import { STREAK_DAYS, TODAY_ENTRIES, TRACKED_HABITS } from '../lib/mockData'

const rise = css({ animation: 'rise .6s token(easings.smooth) both' })
const stats = css({ marginTop: '6px', marginInline: '24px', animationDelay: '.05s' })
const heading = css({ marginTop: '28px', marginInline: '24px', marginBottom: '4px', animationDelay: '.08s' })
// Extra room at the bottom so the Log button never covers the last entry.
const list = css({ marginInline: '24px', paddingBottom: '72px' })
const flame = css({ display: 'flex', color: 'notice' })

export function TodayPage() {
  const [today] = useState(() => formatDay(new Date()))
  // Add ?empty to the address (/today?empty) to see the page with nothing logged.
  // Only needed while the entries are made up. Remove it in sprint 3.
  const [searchParams] = useSearchParams()
  const entries = searchParams.has('empty') ? [] : TODAY_ENTRIES
  const isEmpty = entries.length === 0
  const streak = isEmpty ? 0 : STREAK_DAYS

  const focusMinutes = entries
    .filter((entry) => HABITS[entry.habit].focus && HABITS[entry.habit].unit.many === 'min')
    .reduce((total, entry) => total + entry.amount, 0)
  const habitsDone = new Set(entries.map((entry) => entry.habit)).size

  return (
    <main>
      <TopBar
        title="Today"
        subtitle={today}
        action={
          <IconButton label="To-do and reminders" dot={!isEmpty}>
            <BellIcon />
          </IconButton>
        }
      />

      <StatRow
        className={`${rise} ${stats}`}
        dim={isEmpty}
        stats={[
          { label: 'Focus', value: formatMinutes(focusMinutes) },
          {
            label: 'Streak',
            value: streak,
            icon: streak > 0 && (
              <span className={flame}>
                <FlameIcon />
              </span>
            ),
          },
          { label: 'Habits', value: `${habitsDone} of ${TRACKED_HABITS.length}` },
        ]}
      />

      {isEmpty ? (
        <EmptyToday habits={TRACKED_HABITS} />
      ) : (
        <>
          <SectionHeader className={`${rise} ${heading}`}>Logged today</SectionHeader>
          <ul className={list}>
            {entries.map((entry, i) => (
              <EntryRow key={entry.id} entry={entry} style={{ animationDelay: `${0.12 + i * 0.07}s` }} />
            ))}
          </ul>
          <FloatingActionButton>Log</FloatingActionButton>
        </>
      )}
    </main>
  )
}
