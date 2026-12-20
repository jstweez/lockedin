import { currentSettings } from './settings'

/** Formats a date like "Saturday, Dec 12". */
export function formatDay(date: Date): string {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${weekday}, ${day}`
}

/** Formats a time like "9:10 PM", or "21:10" with the 24-hour clock picked in Units. */
export function formatTime(date: Date): string {
  if (currentSettings().timeFormat === '24h') {
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  }
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

/** Formats minutes like "1h 05m", or "45m" under an hour. */
export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours === 0) return `${minutes}m`
  return `${hours}h ${String(minutes).padStart(2, '0')}m`
}

/** Midnight at the start of the date's day. */
export function startOfDay(date: Date): Date {
  const day = new Date(date)
  day.setHours(0, 0, 0, 0)
  return day
}

/** The same time of day, some days later (or earlier, with a negative number). */
export function addDays(date: Date, days: number): Date {
  const moved = new Date(date)
  moved.setDate(moved.getDate() + days)
  return moved
}

/** How many days before today the date is: 0 for today, 1 for yesterday. */
export function daysAgo(date: Date, now = new Date()): number {
  // Rounded, because a day with a daylight saving change is an hour shorter or longer.
  return Math.round((startOfDay(now).getTime() - startOfDay(date).getTime()) / 86_400_000)
}

export function isToday(date: Date): boolean {
  return daysAgo(date) === 0
}

/** "Today", "Yesterday", or a date like "Thu, Dec 10". */
function dayLabel(date: Date): string {
  const ago = daysAgo(date)
  if (ago === 0) return 'Today'
  if (ago === 1) return 'Yesterday'
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Formats a date and time like "Today, 11:42 PM" or "Thu, Dec 10, 9:10 PM". */
export function formatWhen(date: Date): string {
  return `${dayLabel(date)}, ${formatTime(date)}`
}

/** The same, to go inside a sentence: "today at 11:42 PM" or "Thu, Dec 10 at 9:10 PM". */
export function formatWhenInSentence(date: Date): string {
  const day = dayLabel(date)
  return `${daysAgo(date) <= 1 ? day.toLowerCase() : day} at ${formatTime(date)}`
}

/** Formats minutes like "45 min" or "1 hr 30 min". */
export function formatDuration(total: number): string {
  if (total < 60) return `${total} min`
  const minutes = total % 60
  return `${Math.floor(total / 60)} hr${minutes ? ` ${minutes} min` : ''}`
}

/** Formats minutes like "45m", "1h" or "1h 30m", for a big number on its own. */
export function formatShortDuration(total: number): string {
  if (total < 60) return `${total}m`
  const minutes = total % 60
  return `${Math.floor(total / 60)}h${minutes ? ` ${minutes}m` : ''}`
}

/** Midnight on the first day of the date's week, Sunday or Monday as picked in Units. */
export function startOfWeek(date: Date): Date {
  const firstDay = currentSettings().weekStart === 'sun' ? 0 : 1
  const day = startOfDay(date)
  return addDays(day, -((day.getDay() - firstDay + 7) % 7))
}

/** The days of the week as single letters, in order from the first day of the week. */
export function weekdayLetters(): string[] {
  return currentSettings().weekStart === 'sun' ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
}

/** A key for the date's day, such as "2026-12-20", for adding up entries by day. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Formats a date like "Jan 4", with the year too if it isn't this year: "Jan 4, 2025". */
export function formatShortDate(date: Date): string {
  const sameYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: sameYear ? undefined : 'numeric' })
}
