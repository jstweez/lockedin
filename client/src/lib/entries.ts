import { createContext, useContext } from 'react'
import { isToday } from './dates'
import type { HabitId } from './habits'
import { HABIT_HISTORY } from './mockData'

/** The longest a note on an entry can be. */
export const NOTE_LIMIT = 280

export type Entry = {
  id: string
  habit: HabitId
  amount: number
  note?: string
  loggedAt: Date
}

export type Entries = {
  entries: Entry[]
  /** Whether the entries have come back from the server yet, or couldn't be loaded. */
  status: 'loading' | 'ready' | 'error'
  /** Tries loading the entries again, such as after an error. */
  reload: () => void
  addEntry: (entry: Entry) => void
  updateEntry: (entry: Entry) => void
  deleteEntry: (id: string) => void
}

export const EntriesContext = createContext<Entries | null>(null)

/** Everything logged, plus ways to change it. Only works inside EntriesProvider. */
export function useEntries(): Entries {
  const entries = useContext(EntriesContext)
  if (!entries) throw new Error('useEntries needs an EntriesProvider above it')
  return entries
}

/** Days in a row the habit was logged, counting today once something is logged today. */
export function habitStreak(entries: Entry[], habit: HabitId): number {
  const beforeToday = HABIT_HISTORY[habit]?.streak ?? 0
  const loggedToday = entries.some((entry) => entry.habit === habit && isToday(entry.loggedAt))
  return loggedToday ? beforeToday + 1 : beforeToday
}
