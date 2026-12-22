import { type ReactNode, useCallback, useState } from 'react'
import { dayKey } from '../../lib/dates'
import { type Entry, habitStreak, useEntries } from '../../lib/entries'
import type { HabitId } from '../../lib/habits'
import { LogContext } from '../../lib/log'
import { playSuccess } from '../../lib/sounds'
import { LoggedScreen } from './LoggedScreen'
import { LogSheet } from './LogSheet'

// The Log sheet, and the Logged screen after you log. Both are open for a moment
// while the sheet slides away under the Logged screen fading in.
type LogSheetState = { habit?: HabitId; id: number }
type Celebration = { entry: Entry; streakBefore: number; streakAfter: number; loggedBefore: Set<string> }

/** Holds the Log sheet, so any page or the sidebar can open it with useOpenLog. */
export function LogProvider({ children }: { children: ReactNode }) {
  const { entries, history, addEntry } = useEntries()
  const [logSheet, setLogSheet] = useState<LogSheetState | null>(null)
  const [celebration, setCelebration] = useState<Celebration | null>(null)

  function logged(entry: Entry) {
    const streakBefore = habitStreak(history, entry.habit)
    const streakAfter = habitStreak([...history, entry], entry.habit)
    const loggedBefore = new Set(
      entries.filter((other) => other.habit === entry.habit).map((other) => dayKey(other.loggedAt)),
    )
    addEntry(entry)
    setCelebration({ entry, streakBefore, streakAfter, loggedBefore })
    playSuccess()
  }

  const openLog = useCallback((habit?: HabitId) => setLogSheet({ habit, id: Date.now() }), [])
  const closeLog = useCallback(() => setLogSheet(null), [])
  const closeCelebration = useCallback(() => setCelebration(null), [])

  return (
    <LogContext value={openLog}>
      {children}
      {logSheet && <LogSheet key={logSheet.id} habit={logSheet.habit} onLogged={logged} onClose={closeLog} />}
      {celebration && (
        <LoggedScreen
          entry={celebration.entry}
          streakBefore={celebration.streakBefore}
          streakAfter={celebration.streakAfter}
          loggedBefore={celebration.loggedBefore}
          onDone={closeCelebration}
          onLogAnother={() => {
            closeCelebration()
            openLog()
          }}
        />
      )}
    </LogContext>
  )
}
