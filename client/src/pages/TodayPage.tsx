import { useCallback, useState } from 'react'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { EditEntrySheet } from '../components/log/EditEntrySheet'
import { LoggedScreen } from '../components/log/LoggedScreen'
import { LogSheet } from '../components/log/LogSheet'
import { EmptyToday } from '../components/today/EmptyToday'
import { EntryRow } from '../components/ui/EntryRow'
import { FloatingActionButton } from '../components/ui/FloatingActionButton'
import { IconButton } from '../components/ui/IconButton'
import { BellIcon } from '../components/ui/icons'
import { SectionHeader } from '../components/ui/SectionHeader'
import { StatRow } from '../components/ui/StatRow'
import { StreakFlame } from '../components/ui/StreakFlame'
import { formatDay, formatMinutes, isToday } from '../lib/dates'
import { type Entry, habitStreak, useEntries } from '../lib/entries'
import { HABITS, type HabitId } from '../lib/habits'
import { STREAK_DAYS, TRACKED_HABITS } from '../lib/mockData'
import { playSuccess } from '../lib/sounds'

const rise = css({ animation: 'rise .6s token(easings.smooth) both' })
const stats = css({ marginTop: '6px', marginInline: '24px', animationDelay: '.05s' })
const heading = css({ marginTop: '28px', marginInline: '24px', marginBottom: '4px', animationDelay: '.08s' })
// Extra room at the bottom so the Log button never covers the last entry.
const list = css({ marginInline: '24px', paddingBottom: '72px' })

// The Log sheet, and the Logged screen after you log. Both are open for a moment
// while the sheet slides away under the Logged screen fading in.
type LogSheetState = { habit?: HabitId; id: number }
type Celebration = { entry: Entry; streakBefore: number; streakAfter: number }

export function TodayPage() {
  const [today] = useState(() => formatDay(new Date()))
  const { entries: allEntries, addEntry } = useEntries()
  const [logSheet, setLogSheet] = useState<LogSheetState | null>(null)
  const [celebration, setCelebration] = useState<Celebration | null>(null)
  const [editing, setEditing] = useState<Entry | null>(null)

  // Today's entries, newest first.
  const entries = allEntries
    .filter((entry) => isToday(entry.loggedAt))
    .sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime())
  const isEmpty = entries.length === 0
  const streak = isEmpty ? 0 : STREAK_DAYS

  const focusMinutes = entries
    .filter((entry) => HABITS[entry.habit].focus && HABITS[entry.habit].unit.many === 'min')
    .reduce((total, entry) => total + entry.amount, 0)
  const habitsDone = new Set(entries.map((entry) => entry.habit)).size

  function logged(entry: Entry) {
    const streakBefore = habitStreak(allEntries, entry.habit)
    const streakAfter = habitStreak([...allEntries, entry], entry.habit)
    addEntry(entry)
    setCelebration({ entry, streakBefore, streakAfter })
    playSuccess()
  }

  const openLog = useCallback((habit?: HabitId) => setLogSheet({ habit, id: Date.now() }), [])
  const closeLog = useCallback(() => setLogSheet(null), [])
  const closeCelebration = useCallback(() => setCelebration(null), [])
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
          { label: 'Habits', value: `${habitsDone} of ${TRACKED_HABITS.length}` },
        ]}
      />

      {isEmpty ? (
        <EmptyToday habits={TRACKED_HABITS} onLog={openLog} />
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

      {logSheet && <LogSheet key={logSheet.id} habit={logSheet.habit} onLogged={logged} onClose={closeLog} />}
      {celebration && (
        <LoggedScreen
          entry={celebration.entry}
          streakBefore={celebration.streakBefore}
          streakAfter={celebration.streakAfter}
          onDone={closeCelebration}
          onLogAnother={() => {
            closeCelebration()
            openLog()
          }}
        />
      )}
      {editing && <EditEntrySheet key={editing.id} entry={editing} onClose={closeEdit} />}
    </main>
  )
}
