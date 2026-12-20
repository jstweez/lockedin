import { useEffect, useMemo, useState } from 'react'
import { useEntries } from './entries'
import type { Entry } from './entries'
import { fetchEntries } from './entriesApi'
import type { HabitId } from './habits'

export type HabitHistory = {
  /** Every entry, newest first. */
  entries: Entry[]
  status: 'loading' | 'ready' | 'error'
}

/**
 * Every entry ever logged, newest first, for one habit or for all of them. The last week comes from EntriesProvider,
 * so logging or editing shows up straight away; anything older is loaded once from the server.
 */
export function useHabitHistory(habit?: HabitId): HabitHistory {
  const { entries, since, status: recentStatus } = useEntries()
  const [older, setOlder] = useState<{ habit?: HabitId; entries: Entry[] } | 'error' | null>(null)

  useEffect(() => {
    let current = true
    fetchEntries({ to: since, habit }).then(
      (list) => current && setOlder({ habit, entries: list }),
      (error: unknown) => {
        console.error('Loading history failed:', error)
        if (current) setOlder('error')
      },
    )
    return () => {
      current = false
    }
  }, [habit, since])

  return useMemo(() => {
    if (older === 'error' || recentStatus === 'error') return { entries: [], status: 'error' }
    if (!older || older.habit !== habit || recentStatus === 'loading') return { entries: [], status: 'loading' }
    const recent = entries.filter((entry) => !habit || entry.habit === habit)
    const all = [...recent, ...older.entries].sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime())
    return { entries: all, status: 'ready' }
  }, [entries, older, habit, recentStatus])
}
