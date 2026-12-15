import { useState } from 'react'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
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
  const entries = TODAY_ENTRIES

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
          <IconButton label="To-do and reminders" dot>
            <BellIcon />
          </IconButton>
        }
      />

      <StatRow
        className={`${rise} ${stats}`}
        stats={[
          { label: 'Focus', value: formatMinutes(focusMinutes) },
          {
            label: 'Streak',
            value: STREAK_DAYS,
            icon: (
              <span className={flame}>
                <FlameIcon />
              </span>
            ),
          },
          { label: 'Habits', value: `${habitsDone} of ${TRACKED_HABITS}` },
        ]}
      />

      <SectionHeader className={`${rise} ${heading}`}>Logged today</SectionHeader>
      <ul className={list}>
        {entries.map((entry, i) => (
          <EntryRow key={entry.id} entry={entry} style={{ animationDelay: `${0.12 + i * 0.07}s` }} />
        ))}
      </ul>

      <FloatingActionButton>Log</FloatingActionButton>
    </main>
  )
}
