import { addDays, dayKey, formatMinutes, formatShortDuration, startOfDay, startOfWeek } from './dates'
import type { Entry } from './entries'
import { formatSaved, type HabitId, hitsTarget, isTimed, roundAmount, roundShort, shownHabit, toShown } from './habits'

// Numbers for Progress and a habit's own page, worked out from its entries.

/** Each day's total, by dayKey. Body weight takes the day's last weigh-in instead of adding them up. */
export function dayTotals(habit: HabitId, entries: Entry[]): Map<string, number> {
  const totals = new Map<string, number>()
  // Oldest first, so for body weight the newest weigh-in of a day is the one that stays.
  const oldestFirst = [...entries].sort((a, b) => a.loggedAt.getTime() - b.loggedAt.getTime())
  for (const entry of oldestFirst) {
    const key = dayKey(entry.loggedAt)
    totals.set(key, habit === 'weight' ? entry.amount : (totals.get(key) ?? 0) + entry.amount)
  }
  return totals
}

/** Days in a row with something logged, up to today, or up to yesterday if today isn't logged yet. */
export function currentStreak(totals: Map<string, number>, today = new Date()): number {
  let day = startOfDay(today)
  if (!totals.has(dayKey(day))) day = addDays(day, -1)
  let streak = 0
  while (totals.has(dayKey(day))) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}

/** The most days in a row ever logged. */
export function bestStreak(totals: Map<string, number>): number {
  const days = [...totals.keys()].sort()
  let best = 0
  let run = 0
  let previous: Date | null = null
  for (const key of days) {
    const [year, month, date] = key.split('-').map(Number)
    const day = new Date(year, month - 1, date)
    run = previous && dayKey(addDays(previous, 1)) === key ? run + 1 : 1
    best = Math.max(best, run)
    previous = day
  }
  return best
}

export type WeekDay = {
  letter: string
  state: 'hit' | 'missed' | 'open'
  isToday: boolean
}

/** This week, one day at a time: hit the target, missed it (a past day), or still open. */
export function thisWeek(
  habit: HabitId,
  totals: Map<string, number>,
  target: number,
  letters: string[],
  today = new Date(),
): WeekDay[] {
  const first = startOfWeek(today)
  const todayKey = dayKey(today)
  return letters.map((letter, i) => {
    const day = addDays(first, i)
    const key = dayKey(day)
    const isToday = key === todayKey
    let state: WeekDay['state'] = 'open'
    if (hitsTarget(habit, totals.get(key), target)) state = 'hit'
    else if (day < startOfDay(today)) state = 'missed'
    return { letter, state, isToday }
  })
}

/** How strong a heatmap square is: 0 for nothing logged, then partway, most of the way, and the target hit. */
export type HeatLevel = 0 | 1 | 2 | 3

/** isOutside is a day still to come, or one outside the days picked: drawn as an empty outline. */
export type HeatCell = { level: HeatLevel; isToday: boolean; isOutside: boolean }

/** A month's name under the heatmap, and the column its first day is in. */
export type HeatMonth = { name: string; column: number }

export type Heatmap = { cells: HeatCell[]; weeks: number; months: HeatMonth[]; activeDays: number }

/** Which days to draw: the weeks up to `to`'s week, and with `from` only the days from then on. */
export type HeatSpan = { from?: Date; to?: Date }

/**
 * The last weeks (26 is half a year, 53 a full one), one column per week, from the first day of
 * the week down. The last column is this week, or the week `span.to` is in, with the days still to
 * come left empty.
 */
export function heatmap(
  habit: HabitId,
  totals: Map<string, number>,
  target: number,
  weeks: number,
  today = new Date(),
  span: HeatSpan = {},
): Heatmap {
  const todayStart = startOfDay(today)
  const last = span.to && span.to < todayStart ? startOfDay(span.to) : todayStart
  const first = span.from ? startOfDay(span.from) : undefined
  const start = addDays(startOfWeek(last), -(weeks - 1) * 7)
  const cells: HeatCell[] = []
  const months: HeatMonth[] = []
  let activeDays = 0
  for (let i = 0; i < weeks * 7; i++) {
    const day = addDays(start, i)
    const isOutside = day > last || (first !== undefined && day < first)
    const total = isOutside ? undefined : totals.get(dayKey(day))
    if (total !== undefined) activeDays++
    if (day.getDate() === 1) {
      months.push({ name: day.toLocaleDateString('en-US', { month: 'short' }), column: Math.floor(i / 7) })
    }
    let level: HeatLevel = 0
    if (hitsTarget(habit, total, target)) level = 3
    else if (total !== undefined) level = total >= target / 2 ? 2 : 1
    cells.push({ level, isToday: day.getTime() === todayStart.getTime(), isOutside })
  }
  return {
    cells,
    weeks,
    // Over a year there's only room for every other month. One that starts right at the end has no room either.
    months: months.filter((month, i) => (weeks <= 26 || i % 2 === 0) && month.column < weeks - Math.max(1, weeks * 0.07)),
    activeDays,
  }
}

/** This year's total for each month, January first. Body weight gets each month's average instead. */
export function monthTotals(habit: HabitId, totals: Map<string, number>, year = new Date().getFullYear()): number[] {
  const sums = Array<number>(12).fill(0)
  const counts = Array<number>(12).fill(0)
  for (const [key, total] of totals) {
    const [y, month] = key.split('-').map(Number)
    if (y !== year) continue
    sums[month - 1] += total
    counts[month - 1]++
  }
  return habit === 'weight' ? sums.map((sum, i) => (counts[i] ? sum / counts[i] : 0)) : sums
}

export type HabitSummary = {
  totals: Map<string, number>
  streak: number
  best: number
  /** Everything logged, in the saved unit. For body weight, the latest weigh-in. */
  total: number
  /** Average per day logged, in the saved unit. */
  dailyAverage: number
  activeDays: number
  /** The first day anything was logged. */
  since?: Date
}

/** The headline numbers for one habit, from all its entries. */
export function summarize(habit: HabitId, entries: Entry[]): HabitSummary {
  const totals = dayTotals(habit, entries)
  const sum = [...totals.values()].reduce((a, b) => a + b, 0)
  const newest = entries.reduce<Entry | undefined>((a, b) => (!a || b.loggedAt > a.loggedAt ? b : a), undefined)
  const oldest = entries.reduce<Entry | undefined>((a, b) => (!a || b.loggedAt < a.loggedAt ? b : a), undefined)
  return {
    totals,
    streak: currentStreak(totals),
    best: bestStreak(totals),
    total: habit === 'weight' ? (newest?.amount ?? 0) : sum,
    dailyAverage: totals.size ? sum / totals.size : 0,
    activeDays: totals.size,
    since: oldest?.loggedAt,
  }
}

/** A habit's totals in one line, such as "91h 15m · 18 min/day" or "1,284 pages · 9/day". */
export function summaryLine(habit: HabitId, summary: HabitSummary, empty = 'Nothing logged yet'): string {
  if (summary.activeDays === 0) return empty
  const info = shownHabit(habit)
  if (isTimed(info)) {
    const average = Math.round(summary.dailyAverage)
    return `${formatMinutes(Math.round(summary.total))} · ${average < 60 ? `${average} min` : formatShortDuration(average)}/day`
  }
  const write = (saved: number) => {
    const amount = roundShort(toShown(habit, saved))
    return `${amount.toLocaleString('en-US')} ${amount === 1 ? info.unit.one : info.unit.many}`
  }
  // Adding up weigh-ins means nothing, so body weight shows the latest one, to the decimal.
  if (habit === 'weight') return `${formatSaved(habit, roundAmount(summary.total))} · ${write(summary.dailyAverage)} avg`
  return `${write(summary.total)} · ${roundShort(toShown(habit, summary.dailyAverage))}/day`
}
