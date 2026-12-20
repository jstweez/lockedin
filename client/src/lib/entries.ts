import { createContext, useContext } from 'react'
import { addDays, daysAgo, formatTime, isToday, startOfDay } from './dates'
import { currentStreak, dayTotals } from './habitStats'
import { formatSaved, type HabitId } from './habits'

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
  /** Everything logged since the start of `since`'s day, the last week. Older entries are loaded where they're needed. */
  entries: Entry[]
  since: Date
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

/**
 * Days in a row the habit was logged, counting today once something is logged today.
 * Worked out from the entries loaded, the last week, so it tops out at 7 until Progress loads more.
 */
export function habitStreak(entries: Entry[], habit: HabitId): number {
  return currentStreak(dayTotals(habit, entries.filter((entry) => entry.habit === habit)))
}

/** The same, up to yesterday: the streak before anything logged today. */
export function streakBeforeToday(entries: Entry[], habit: HabitId): number {
  const earlier = entries.filter((entry) => entry.habit === habit && !isToday(entry.loggedAt))
  return currentStreak(dayTotals(habit, earlier), addDays(startOfDay(new Date()), -1))
}

/** Days in a row with anything logged, counting today once something is logged today. */
export function overallStreak(entries: Entry[]): number {
  return currentStreak(dayTotals('code', entries))
}

/** The last time the habit was logged, such as "45 min yesterday" or "3 games, Thu 9:10 PM". */
export function lastLogged(entries: Entry[], habit: HabitId): string | undefined {
  const last = entries
    .filter((entry) => entry.habit === habit)
    .sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime())[0]
  if (!last) return undefined
  const amount = formatSaved(habit, last.amount)
  const ago = daysAgo(last.loggedAt)
  if (ago === 0) return `${amount} today`
  if (ago === 1) return `${amount} yesterday`
  return `${amount}, ${last.loggedAt.toLocaleDateString('en-US', { weekday: 'short' })} ${formatTime(last.loggedAt)}`
}
