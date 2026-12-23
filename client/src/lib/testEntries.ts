import { addDays } from './dates'
import type { Entry } from './entries'
import type { HabitId } from './habits'

// For tests: a fixed "now", and entries logged a number of days before it.

/** Wednesday, December 17 2025, at 6 PM, so tests don't depend on when they run. */
export const NOW = new Date(2025, 11, 17, 18, 0)

let next = 0

/** An entry for the habit, logged at noon the given number of days before NOW. */
export function logged(habit: HabitId, amount: number, daysAgo: number): Entry {
  const day = addDays(NOW, -daysAgo)
  day.setHours(12, 0, 0, 0)
  return { id: `test-${next++}`, habit, amount, loggedAt: day }
}

/** The same amount of a habit on each of these days. */
export function loggedOn(habit: HabitId, amount: number, days: number[]): Entry[] {
  return days.map((daysAgo) => logged(habit, amount, daysAgo))
}

/** The numbers from `from` up to and including `to`, such as days 0 to 6. */
export function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
}
