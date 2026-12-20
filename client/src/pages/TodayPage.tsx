import { useCallback, useState } from 'react'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { EditEntrySheet } from '../components/log/EditEntrySheet'
import { EmptyToday } from '../components/today/EmptyToday'
import { Button } from '../components/ui/Button'
import { EntryRow } from '../components/ui/EntryRow'
import { FloatingActionButton } from '../components/ui/FloatingActionButton'
import { IconButton } from '../components/ui/IconButton'
import { BellIcon } from '../components/ui/icons'
import { rise } from '../components/ui/motion'
import { SectionHeader } from '../components/ui/SectionHeader'
import { StatRow } from '../components/ui/StatRow'
import { StreakFlame } from '../components/ui/StreakFlame'
import { formatDay, formatMinutes, isToday } from '../lib/dates'
import { type Entry, overallStreak, useEntries } from '../lib/entries'
import { HABITS } from '../lib/habits'
import { useOpenLog } from '../lib/log'
import { useUserHabits } from '../lib/userHabits'

const stats = css({ marginTop: '6px', marginInline: '24px', animationDelay: '.05s' })
const heading = css({ marginTop: '28px', marginInline: '24px', marginBottom: '4px', animationDelay: '.08s' })
// Shown instead of the list if the server can't be reached.
const problem = css({ marginTop: '48px', paddingInline: '32px', textAlign: 'center' })
const problemTitle = css({ fontFamily: 'serif', fontSize: '22px', fontWeight: 500, lineHeight: 1.36 })
const retryButton = css({ marginTop: '20px', marginInline: 'auto' })
const problemText = css({ marginTop: '6px', color: 'subtle', fontSize: '15px', lineHeight: 1.5 })
// Extra room at the bottom so the Log button never covers the last entry.
const list = css({ marginInline: '24px', paddingBottom: '72px' })

export function TodayPage() {
  const [today] = useState(() => formatDay(new Date()))
  const { entries: allEntries, status: entriesStatus, reload: reloadEntries } = useEntries()
  const { tracked, status: habitsStatus, reload: reloadHabits } = useUserHabits()
  const status = bothLoaded(entriesStatus, habitsStatus)
  const openLog = useOpenLog()
  const [editing, setEditing] = useState<Entry | null>(null)

  // Today's entries, newest first.
  const entries = allEntries
    .filter((entry) => isToday(entry.loggedAt))
    .sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime())
  const isEmpty = entries.length === 0
  const streak = isEmpty ? 0 : overallStreak(allEntries)

  const focusMinutes = entries
    .filter((entry) => HABITS[entry.habit].focus && HABITS[entry.habit].unit.many === 'min')
    .reduce((total, entry) => total + entry.amount, 0)
  // Of the habits you track, how many have something logged today.
  const habitsDone = new Set(entries.map((entry) => entry.habit).filter((habit) => tracked.includes(habit))).size

  const closeEdit = useCallback(() => setEditing(null), [])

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
            icon: streak > 0 && <StreakFlame size={28} />,
          },
          { label: 'Habits', value: `${habitsDone} of ${tracked.length}` },
        ]}
      />

      {status === 'error' ? (
        <div className={`${rise} ${problem}`}>
          <p className={problemTitle}>Couldn't load your entries</p>
          <p className={problemText}>Check that the server is running, then try again.</p>
          <Button
            width="fit"
            className={retryButton}
            onClick={() => {
              if (entriesStatus === 'error') reloadEntries()
              if (habitsStatus === 'error') reloadHabits()
            }}
          >
            Try again
          </Button>
        </div>
      ) : status === 'loading' ? null : isEmpty ? (
        <EmptyToday habits={tracked} onLog={openLog} />
      ) : (
        <>
          <SectionHeader className={`${rise} ${heading}`}>Logged today</SectionHeader>
          <ul className={list}>
            {entries.map((entry, i) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                style={{ animationDelay: `${0.12 + i * 0.07}s` }}
                onClick={() => setEditing(entry)}
              />
            ))}
          </ul>
          <FloatingActionButton onClick={() => openLog()}>Log</FloatingActionButton>
        </>
      )}

      {editing && <EditEntrySheet key={editing.id} entry={editing} onClose={closeEdit} />}
    </main>
  )
}

type Status = 'loading' | 'ready' | 'error'

/** Ready once both have loaded, or an error if either couldn't. */
function bothLoaded(a: Status, b: Status): Status {
  if (a === 'error' || b === 'error') return 'error'
  if (a === 'loading' || b === 'loading') return 'loading'
  return 'ready'
}
