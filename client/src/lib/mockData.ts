import type { Entry } from './entries'
import type { HabitId } from './habits'

// Made-up data so Today has something to show. The API replaces this in sprint 3.

function todayAt(hours: number, minutes: number): Date {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}

export const TODAY_ENTRIES: Entry[] = [
  { id: '1', habit: 'code', amount: 45, note: 'Drizzle schema for LockedIn', loggedAt: todayAt(23, 42) },
  { id: '2', habit: 'chess', amount: 3, note: 'Rapid 1881 to 1889', loggedAt: todayAt(21, 10) },
  { id: '3', habit: 'gym', amount: 60, note: 'Push day', loggedAt: todayAt(18, 30) },
  { id: '4', habit: 'spanish', amount: 20, note: 'Speak app', loggedAt: todayAt(14, 5) },
  { id: '5', habit: 'reading', amount: 12, loggedAt: todayAt(8, 15) },
]

export const STREAK_DAYS = 12

/** The habits you track, in order. Empty Today shows the first few. */
export const TRACKED_HABITS: HabitId[] = ['code', 'spanish', 'chess', 'reading', 'gym', 'run']

/** The habits in the Log sheet, most recently logged first. */
export const RECENT_HABITS: HabitId[] = ['code', 'chess', 'gym', 'spanish', 'reading', 'run', 'finance', 'weight']

/**
 * Each habit's streak up to yesterday, and the last time it was logged before today.
 * Today's entries are added on top of these.
 */
export const HABIT_HISTORY: Partial<Record<HabitId, { streak: number; last?: string }>> = {
  code: { streak: 3, last: '45 min yesterday' },
  chess: { streak: 6, last: '3 games yesterday' },
  gym: { streak: 0, last: 'Push day, Thu' },
  spanish: { streak: 10, last: '20 min yesterday' },
  reading: { streak: 1, last: '12 pages yesterday' },
  run: { streak: 0, last: '2.1 mi, Mon' },
  weight: { streak: 0, last: '162.4 lb, Sun' },
}
