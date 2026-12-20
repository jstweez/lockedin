import { daysAgo, startOfWeek } from './dates'
import type { Entry } from './entries'
import { dayTotals } from './habitStats'
import { type HabitId, hitsTarget } from './habits'

// The Lock-in score: 0 to 1000 for how consistent you've been over the last 30 days.

export const WINDOW = 30 // days
export const DAYS_TO_UNLOCK = 7
const WEEKS = 4 // finished weeks whose targets count
/** What each part is worth, in percent. Once the app has reminders, they take 10 and this goes to 40, 30 and 20. */
export const WEIGHTS = { consistency: 45, streaks: 33, targets: 22 }

/** Private stats never count toward the score. */
const PRIVATE: HabitId[] = ['weight', 'meals', 'screen', 'sleep']

export type Zone = { name: string; color: string }

/** Five equal zones, 200 points each. */
export const ZONES: Zone[] = [
  { name: 'Off track', color: '#e5484d' },
  { name: 'Slipping', color: '#f0883e' },
  { name: 'Building', color: '#f5c542' },
  { name: 'Locked in', color: '#8fd14f' },
  { name: 'Elite', color: '#30a46c' },
]

/** The lowest and highest score in a zone, by its place in the list, such as 600 to 799. */
export function zoneRange(index: number): [number, number] {
  return [index * 200, index === ZONES.length - 1 ? 1000 : index * 200 + 199]
}

/** The zone for a score from 0 to 1000. */
export function zoneFor(score: number): Zone {
  return ZONES[Math.min(ZONES.length - 1, Math.floor(score / 200))]
}

/** A habit that counts, with its target. */
export type ScoredHabit = { habit: HabitId; targetDays: number; targetAmount: number }

/** Part of what you could have done, such as 4 of 5 streaks. */
export type Part = { done: number; of: number }

export type Factors = {
  /** From 0 to 1: days you hit a habit's target, next to how many days a week you aim for. */
  consistency: number
  /** Habits still going: logged today or yesterday, or longer ago if your target leaves rest days. */
  streaks: Part
  /** Weekly targets met. Nothing to count until your first full week is over, unless you've already met one. */
  targets: Part
}

export type LockInScore = Factors & {
  /** Days with something logged, up to the 7 it takes to unlock the score. */
  daysLogged: number
  daysToUnlock: number
  /** Null until it unlocks. */
  score: number | null
  /** How much it moved since a week ago, or null if it wasn't unlocked then. */
  change: number | null
  /** The highest it's ever been, going by the targets you have now. */
  best: number | null
}

/** Whether a habit counts toward the score. */
export function countsTowardScore(habit: HabitId): boolean {
  return !PRIVATE.includes(habit)
}

/** Recent days count more: today counts in full, 30 days ago about a quarter. */
export function dayWeight(ago: number): number {
  return 0.26 + 0.74 * ((WINDOW - 1 - ago) / (WINDOW - 1)) ** 1.6
}

/** A habit's days as lists, where 0 is the first day anything was logged. */
type Days = {
  targetDays: number
  logged: boolean[]
  hit: boolean[]
  /** The first day this habit was logged, or 0 if it never was, so an ignored habit still counts. */
  first: number
}

function factorsOn(day: number, habits: Days[], weekStart: number): Factors {
  let consistency = 0
  const streaks = { done: 0, of: habits.length }
  const targets = { done: 0, of: 0 }

  for (const { targetDays, logged, hit, first } of habits) {
    // A habit you started later counts from the day you started it.
    const start = first <= day ? first : 0

    let got = 0
    let possible = 0
    for (let d = Math.max(start, day - WINDOW + 1); d <= day; d++) {
      // The last day isn't over, so it only counts once it's hit.
      if (d === day && !hit[d]) continue
      const weight = dayWeight(day - d)
      if (hit[d]) got += weight
      possible += weight
    }
    // Hitting it as many days a week as you aim for is 100%, so rest days don't cost anything.
    if (possible > 0) consistency += Math.min(1, got / (possible * (targetDays / 7)))

    // Aiming for 5 days a week leaves 2 to rest, so a streak only ends here after more than that.
    const restDays = 7 - targetDays
    if (logged.slice(Math.max(0, day - 1 - restDays), day + 1).includes(true)) streaks.done++

    for (let week = 0; week <= WEEKS; week++) {
      const from = weekStart - week * 7
      const met = hit.slice(Math.max(0, from), Math.max(0, Math.min(from + 7, day + 1))).filter(Boolean).length >= targetDays
      // This week, or the week you started the habit in, only counts if it's met.
      if (met || (week > 0 && from >= start)) targets.of++
      if (met) targets.done++
    }
  }
  return { consistency: habits.length ? consistency / habits.length : 0, streaks, targets }
}

function scoreFrom({ consistency, streaks, targets }: Factors): number {
  const parts = [{ weight: WEIGHTS.consistency, value: consistency }]
  if (streaks.of > 0) parts.push({ weight: WEIGHTS.streaks, value: streaks.done / streaks.of })
  if (targets.of > 0) parts.push({ weight: WEIGHTS.targets, value: targets.done / targets.of })
  const total = parts.reduce((sum, part) => sum + part.weight, 0)
  return Math.round((parts.reduce((sum, part) => sum + part.weight * part.value, 0) / total) * 1000)
}

/** Your Lock-in score and what it's made of, from every entry and the habits that count. */
export function lockInScore(habits: ScoredHabit[], entries: Entry[], now = new Date()): LockInScore {
  const counted = habits.map((scored) => ({
    ...scored,
    entries: entries.filter((entry) => entry.habit === scored.habit),
  }))
  // Every day since the first entry gets a number, and today is the last one.
  const today = counted.flatMap((habit) => habit.entries).reduce((most, entry) => Math.max(most, daysAgo(entry.loggedAt, now)), 0)

  const days = counted.map(({ habit, entries, targetDays, targetAmount }): Days => {
    const logged = Array<boolean>(today + 1).fill(false)
    const hit = Array<boolean>(today + 1).fill(false)
    for (const [key, total] of dayTotals(habit, entries)) {
      const [year, month, date] = key.split('-').map(Number)
      const day = today - daysAgo(new Date(year, month - 1, date), now)
      if (day > today) continue // Logged on a device whose clock runs ahead.
      logged[day] = true
      hit[day] = hitsTarget(habit, total, targetAmount)
    }
    return { targetDays, logged, hit, first: Math.max(0, logged.indexOf(true)) }
  })

  const thisWeek = today - daysAgo(startOfWeek(now), now)
  const factorsFor = (day: number) => factorsOn(day, days, thisWeek - 7 * Math.ceil(Math.max(0, thisWeek - day) / 7))

  // The score on each day, once 7 days have something logged.
  let daysLogged = 0
  const scores = Array.from({ length: today + 1 }, (_, day) => {
    if (days.some(({ logged }) => logged[day])) daysLogged++
    return daysLogged >= DAYS_TO_UNLOCK ? scoreFrom(factorsFor(day)) : null
  })
  const score = scores[today]
  const weekAgo = scores[today - 7] ?? null

  return {
    ...factorsFor(today),
    daysLogged: Math.min(daysLogged, DAYS_TO_UNLOCK),
    daysToUnlock: DAYS_TO_UNLOCK,
    score,
    change: score === null || weekAgo === null ? null : score - weekAgo,
    best: score === null ? null : Math.max(...scores.map((value) => value ?? 0)),
  }
}
