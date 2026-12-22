import { useMemo } from 'react'
import { type Entry, useEntries } from './entries'
import type { HabitId } from './habits'

export type HabitHistory = {
  /** Every entry, newest first. */
  entries: Entry[]
  status: 'loading' | 'ready' | 'error'
}

/** Every entry ever logged, newest first, for one habit or for all of them. Logging or editing shows up straight away. */
export function useHabitHistory(habit?: HabitId): HabitHistory {
  const { history, status } = useEntries()

  return useMemo(() => {
    if (status !== 'ready') return { entries: [], status }
    return { entries: habit ? history.filter((entry) => entry.habit === habit) : history, status }
  }, [history, habit, status])
}
