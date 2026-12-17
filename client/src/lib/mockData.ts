import type { HabitId } from './habits'

// Made-up data for what the server doesn't have yet. Habits come from it in sprint 6,
// and streaks and history in sprint 7.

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
