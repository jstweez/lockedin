import { addDays, formatShortDate, startOfDay, startOfWeek } from './dates'

// The span of days Progress shows your habits for.

export type RangeKind = 'month' | 'quarter' | 'year' | 'all' | 'custom'

/** One of the quick picks, or days you picked yourself. */
export type DateRange = { kind: Exclude<RangeKind, 'custom'> } | { kind: 'custom'; from: Date; to: Date }

/** The quick picks above your habits. */
export const QUICK_RANGES: { value: Exclude<RangeKind, 'custom'>; label: string }[] = [
  { value: 'month', label: '1M' },
  { value: 'quarter', label: '3M' },
  { value: 'year', label: '1Y' },
  { value: 'all', label: 'All' },
]

const MOST_WEEKS = 53 // A year is as many columns as fit on a phone.

/** Midnight on the same date some months before, such as Sep 21 for Dec 21. */
export function monthsBefore(date: Date, months: number): Date {
  const day = startOfDay(date)
  return new Date(day.getFullYear(), day.getMonth() - months, day.getDate())
}

/** Whole days from one date to another, counting both. */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000) + 1
}

export type ResolvedRange = {
  /** The first day in the range, at midnight. */
  from: Date
  /** The last day in the range, at midnight. */
  to: Date
  /** Columns in each habit's graph. */
  weeks: number
  /** Only the days you picked are drawn: the quick picks fill their weeks. */
  exact: boolean
  /** Such as "Last 30 days" or "Dec 1 – Dec 13". */
  label: string
}

/** The days in a range, given when you first logged anything. */
export function resolveRange(range: DateRange, firstLog: Date | undefined, now = new Date()): ResolvedRange {
  const today = startOfDay(now)
  // Every week the range touches, up to a year's worth.
  const weeksFrom = (from: Date, to: Date) =>
    Math.min(MOST_WEEKS, Math.round((daysBetween(startOfWeek(from), startOfWeek(to)) - 1) / 7) + 1)

  switch (range.kind) {
    case 'month':
      return { from: addDays(today, -29), to: today, weeks: 5, exact: false, label: 'Last 30 days' }
    case 'quarter':
      return { from: addDays(monthsBefore(today, 3), 1), to: today, weeks: 13, exact: false, label: 'Last 3 months' }
    case 'year':
      return { from: addDays(monthsBefore(today, 12), 1), to: today, weeks: 53, exact: false, label: 'Last 12 months' }
    case 'all': {
      const from = firstLog ? startOfDay(firstLog) : today
      return { from, to: today, weeks: weeksFrom(from, today), exact: false, label: 'All time' }
    }
    case 'custom': {
      const label =
        daysBetween(range.from, range.to) === 1
          ? formatShortDate(range.from)
          : `${formatShortDate(range.from)} – ${formatShortDate(range.to)}`
      return { from: range.from, to: range.to, weeks: weeksFrom(range.from, range.to), exact: true, label }
    }
  }
}

/** Whether a moment falls on one of the range's days. */
export function inRange(date: Date, { from, to }: { from: Date; to: Date }): boolean {
  return date >= from && date < addDays(to, 1)
}

/** The ready-made spans in the date range sheet, worked out for today. */
export function rangePresets(now = new Date()): { label: string; from: Date; to: Date }[] {
  const today = startOfDay(now)
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  return [
    { label: 'Last 7 days', from: addDays(today, -6), to: today },
    { label: 'This month', from: monthStart, to: today },
    { label: 'Last month', from: monthsBefore(monthStart, 1), to: addDays(monthStart, -1) },
    { label: 'This year', from: new Date(today.getFullYear(), 0, 1), to: today },
    { label: 'Last 90 days', from: addDays(today, -89), to: today },
  ]
}
