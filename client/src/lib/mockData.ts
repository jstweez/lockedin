import type { HabitId } from './habits'

// Made-up data so Today has something to show. The API replaces this in sprint 3.

export type Entry = {
  id: string
  habit: HabitId
  amount: number
  note?: string
  loggedAt: Date
}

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
