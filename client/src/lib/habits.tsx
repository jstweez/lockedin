import type { ReactNode } from 'react'
import { formatDuration, formatShortDuration } from './dates'
import { currentSettings } from './settings'

export type HabitId =
  | 'code'
  | 'spanish'
  | 'chess'
  | 'reading'
  | 'gym'
  | 'run'
  | 'finance'
  | 'weight'
  | 'meals'
  | 'sleep'
  | 'screen'
  | 'classes'
  | 'leetcode'
  | 'github'

export type Habit = {
  name: string
  /** A shorter name for tight spots, such as under the icons in the Log sheet. */
  shortName?: string
  color: string
  /** Counts toward the Focus total on Today. */
  focus: boolean
  /** How an amount is written, such as "45 min" or "3 games". */
  unit: { one: string; many: string }
  /**
   * A short label, or the lines of an outline icon (drawn on a 24 by 24 grid).
   * A compact label is sized like the outline icons, for lowercase text such as "lb".
   */
  glyph: { text: string; compact?: boolean } | { paths: ReactNode }
  /**
   * For habits not counted in minutes: where the Log sheet starts, its +/- step and quick picks.
   * With a wheel, the amount is picked on a number wheel between min and max instead of + and -.
   */
  amount?: { start: number; step: number; quick: number[]; wheel?: { min: number; max: number } }
}

const MIN = { one: 'min', many: 'min' }

export const HABITS: Record<HabitId, Habit> = {
  code: { name: 'Programming', shortName: 'Code', color: '#3d7bf0', focus: true, unit: MIN, glyph: { text: '</>' } },
  spanish: { name: 'Spanish', color: '#f0663a', focus: true, unit: MIN, glyph: { text: 'Es' } },
  chess: {
    name: 'Chess',
    color: '#4fae5c',
    focus: false,
    unit: { one: 'game', many: 'games' },
    amount: { start: 3, step: 1, quick: [1, 2, 3, 5, 10] },
    glyph: {
      paths: (
        <>
          <path d="M7.5 17h9.5M6.5 20h12" />
          <path d="M9 17c0-3 2-4.5 2.5-6l-3.1 1.2c-1 .4-1.9-.5-1.4-1.4L9.5 6.5 10 4l1.6 1.3c3.9.2 6.4 3.2 5.9 7.7l-.5 4" />
          <circle cx="11.3" cy="8" r=".7" fill="currentColor" stroke="none" />
        </>
      ),
    },
  },
  reading: {
    name: 'Reading',
    color: '#e9a23b',
    focus: false,
    unit: { one: 'page', many: 'pages' },
    amount: { start: 20, step: 5, quick: [5, 10, 20, 30, 50] },
    glyph: {
      paths: (
        <>
          <path d="M3.5 6c2.5-1.3 5.3-1.3 8.5.8 3.2-2.1 6-2.1 8.5-.8v12.5c-2.5-1.3-5.3-1.3-8.5.8-3.2-2.1-6-2.1-8.5-.8z" />
          <path d="M12 6.8v12.5" />
        </>
      ),
    },
  },
  gym: {
    name: 'Gym',
    color: '#e5484d',
    focus: false,
    unit: MIN,
    glyph: { paths: <path d="M6.5 7.5v9M3.5 9.5v5M17.5 7.5v9M20.5 9.5v5M6.5 12h11" /> },
  },
  run: {
    name: 'Run',
    color: '#22b3a6',
    focus: false,
    unit: { one: 'mi', many: 'mi' },
    amount: { start: 3, step: 0.5, quick: [1, 2, 3, 5, 6.2] },
    glyph: {
      paths: (
        <>
          <circle cx="15" cy="4.5" r="1.8" />
          <path d="M8 11.5l2-2.5 3.2-1 2 3 3 .5" />
          <path d="M13.2 8 11 13l3 2.5-1 4.5" />
          <path d="M11 13l-2 3.5H5.5" />
        </>
      ),
    },
  },
  finance: {
    name: 'Finance',
    color: '#16a34a',
    focus: true,
    unit: MIN,
    glyph: {
      paths: (
        <>
          <path d="M12 3v18" />
          <path d="M16.5 7.5c-.7-1.4-2.4-2.3-4.5-2.3-2.6 0-4.3 1.3-4.3 3.2 0 4.5 9 2.5 9 7.1 0 2-1.9 3.3-4.7 3.3-2.3 0-4-1-4.7-2.6" />
        </>
      ),
    },
  },
  weight: {
    name: 'Body weight',
    shortName: 'Weight',
    color: '#8e6cef',
    focus: false,
    unit: { one: 'lb', many: 'lb' },
    glyph: { text: 'lb', compact: true },
    amount: { start: 162, step: 0.2, quick: [160, 161, 162, 163, 164], wheel: { min: 50, max: 500 } },
  },
  meals: {
    name: 'Meals',
    color: '#f08c2e',
    focus: false,
    unit: { one: 'meal', many: 'meals' },
    amount: { start: 1, step: 1, quick: [1, 2, 3, 4, 5] },
    glyph: {
      paths: (
        <>
          <path d="M5.5 3v5a2.5 2.5 0 0 0 5 0V3M8 3v18" />
          <path d="M18.5 21V3c-2.5 1.2-3.8 4-3.8 7.5V13h3.8" />
        </>
      ),
    },
  },
  sleep: {
    name: 'Sleep',
    color: '#5b5bd6',
    focus: false,
    unit: { one: 'hr', many: 'hr' },
    amount: { start: 8, step: 0.5, quick: [6, 7, 7.5, 8, 9] },
    glyph: { paths: <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" /> },
  },
  screen: {
    name: 'Screen time',
    color: '#c04fd0',
    focus: false,
    unit: MIN,
    glyph: {
      paths: (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2.5" />
          <path d="M11 18h2" />
        </>
      ),
    },
  },
  classes: {
    name: 'Classes',
    color: '#0ea5c6',
    focus: true,
    unit: MIN,
    glyph: {
      paths: (
        <>
          <path d="M3 9l9-4.5L21 9l-9 4.5z" />
          <path d="M7 11v4.5c2.8 2 7.2 2 10 0V11" />
        </>
      ),
    },
  },
  leetcode: {
    name: 'LeetCode',
    color: '#f5a524',
    focus: true,
    unit: { one: 'problem', many: 'problems' },
    amount: { start: 1, step: 1, quick: [1, 2, 3, 4, 5] },
    glyph: {
      paths: (
        <>
          <path d="M8 4c-2 0-2.5 1-2.5 2.5v3c0 1.2-.8 2.5-2 2.5 1.2 0 2 1.3 2 2.5v3C5.5 19 6 20 8 20" />
          <path d="M16 4c2 0 2.5 1 2.5 2.5v3c0 1.2.8 2.5 2 2.5-1.2 0-2 1.3-2 2.5v3c0 1.5-.5 2.5-2.5 2.5" />
          <path d="M9.5 12.2l1.8 1.8 3.2-3.6" />
        </>
      ),
    },
  },
  github: {
    name: 'GitHub',
    color: '#3b424c',
    focus: false,
    unit: { one: 'commit', many: 'commits' },
    amount: { start: 1, step: 1, quick: [1, 2, 3, 5, 10] },
    glyph: {
      paths: (
        <>
          <circle cx="6.5" cy="6" r="2" />
          <circle cx="6.5" cy="18" r="2" />
          <circle cx="17.5" cy="9" r="2" />
          <path d="M6.5 8v8M17.5 11c0 3-4 3-11 5" />
        </>
      ),
    },
  },
}

/** Habits counted in minutes get a time wheel in the Log sheet, the rest get + and - buttons. */
export function isTimed(habit: Habit): boolean {
  return habit.unit.many === 'min'
}

/** The Log sheet's start, step and quick picks for a habit not counted in minutes. */
export function amountSettings(habit: Habit): NonNullable<Habit['amount']> {
  return habit.amount ?? { start: 1, step: 1, quick: [1, 2, 3, 5, 10] }
}

/** Rounds to one decimal place, so steps of 0.2 don't drift to 162.60000000000002. */
export function roundAmount(amount: number): number {
  return Math.round(amount * 10) / 10
}

/** One decimal while it's small, then whole numbers: 2.5, then 161. */
export function roundShort(value: number): number {
  return value >= 10 ? Math.round(value) : roundAmount(value)
}

/** Writes an amount with its unit, such as "45 min" or "1 game". */
export function formatAmount(habit: Habit, amount: number): string {
  return `${amount} ${amount === 1 ? habit.unit.one : habit.unit.many}`
}

// Units. Amounts are saved in lb and mi, and shown in kg or km if that's what you picked in Units.

const LB_PER_KG = 2.20462
const KM_PER_MI = 1.609344

/** How many shown units make one saved unit for the habit: 1 unless it's shown in kg or km. */
function unitFactor(id: HabitId): number {
  const { weightUnit, distanceUnit } = currentSettings()
  if (id === 'weight' && weightUnit === 'kg') return 1 / LB_PER_KG
  if (id === 'run' && distanceUnit === 'km') return KM_PER_MI
  return 1
}

/** The habit as it's shown to you: Body weight in kg and Run in km, if you picked those in Units. */
export function shownHabit(id: HabitId): Habit {
  const habit = HABITS[id]
  const { weightUnit, distanceUnit } = currentSettings()
  if (id === 'weight' && weightUnit === 'kg') {
    return {
      ...habit,
      unit: { one: 'kg', many: 'kg' },
      glyph: { text: 'kg', compact: true },
      amount: { start: 73.5, step: 0.1, quick: [72, 73, 74, 75, 76], wheel: { min: 20, max: 230 } },
    }
  }
  if (id === 'run' && distanceUnit === 'km') {
    return { ...habit, unit: { one: 'km', many: 'km' }, amount: { start: 5, step: 0.5, quick: [2, 3, 5, 10, 21.1] } }
  }
  return habit
}

/** A saved amount in the unit you see, such as 162.4 lb as 73.7 kg. */
export function toShown(id: HabitId, saved: number): number {
  const factor = unitFactor(id)
  return factor === 1 ? saved : roundAmount(saved * factor)
}

/** An amount you picked, in the unit it's saved in. */
export function toSaved(id: HabitId, shown: number): number {
  return shown / unitFactor(id)
}

/** A saved amount written with the unit you see, such as "45 min" or "73.7 kg". */
export function formatSaved(id: HabitId, saved: number): string {
  return formatAmount(shownHabit(id), toShown(id, saved))
}

// Weekly targets: how many days a week, and how much on a day counts as hitting it.

type Target = {
  /** How much a day, in the saved unit, until you pick your own. */
  amount: number
  /** The amounts to pick from, in the shown unit. Run has its own for km. */
  choices: number[]
  kmChoices?: number[]
  /** For screen time: staying under the amount is the goal. */
  limit?: boolean
  /** Any log counts, such as one weigh-in. Then there's no amount to pick. */
  anyLog?: string
}

const TIMED_CHOICES = [15, 30, 45, 60, 90, 120]

export const TARGETS: Record<HabitId, Target> = {
  code: { amount: 60, choices: TIMED_CHOICES },
  spanish: { amount: 20, choices: [10, 15, 20, 30, 45, 60] },
  chess: { amount: 3, choices: [1, 2, 3, 5, 10, 15] },
  reading: { amount: 10, choices: [5, 10, 20, 30, 40, 50] },
  gym: { amount: 60, choices: [30, 45, 60, 75, 90, 120] },
  run: { amount: 2, choices: [1, 2, 3, 4, 5, 6.2], kmChoices: [2, 3, 5, 8, 10, 21.1] },
  finance: { amount: 15, choices: [10, 15, 20, 30, 45, 60] },
  weight: { amount: 1, choices: [], anyLog: 'weigh-in' },
  meals: { amount: 3, choices: [1, 2, 3, 4, 5, 6] },
  sleep: { amount: 8, choices: [6, 7, 7.5, 8, 8.5, 9] },
  screen: { amount: 240, choices: [60, 120, 180, 240, 300, 360], limit: true },
  classes: { amount: 60, choices: [30, 50, 75, 90, 120, 180] },
  leetcode: { amount: 1, choices: [1, 2, 3, 4, 5, 6] },
  github: { amount: 1, choices: [1, 2, 3, 5, 8, 10] },
}

/** The amounts to pick from for a daily target, in the shown unit. */
export function targetChoices(id: HabitId): number[] {
  const target = TARGETS[id]
  return id === 'run' && currentSettings().distanceUnit === 'km' ? (target.kmChoices ?? target.choices) : target.choices
}

/** A target amount picked from the chips, such as "1h 30m" or "3 games". */
export function formatChoice(id: HabitId, shown: number): string {
  return isTimed(HABITS[id]) ? formatShortDuration(shown) : formatAmount(shownHabit(id), shown)
}

/** A day's target amount, such as "60 min", "3 games", "under 4 hr" or "1 weigh-in". */
export function formatTargetAmount(id: HabitId, saved: number): string {
  const target = TARGETS[id]
  if (target.anyLog) return `1 ${target.anyLog}`
  const amount = isTimed(HABITS[id]) ? formatDuration(saved) : formatSaved(id, saved)
  return `${target.limit ? 'under ' : ''}${amount}`
}

/** The same with "a day", such as "60 min a day". */
export function formatDailyTarget(id: HabitId, saved: number): string {
  return `${formatTargetAmount(id, saved)} a day`
}

/** Whether a day's total hits the target. For screen time, a logged day under the limit. */
export function hitsTarget(id: HabitId, dayTotal: number | undefined, saved: number): boolean {
  if (dayTotal === undefined) return false
  const target = TARGETS[id]
  if (target.anyLog) return true
  if (target.limit) return dayTotal <= saved
  // A little slack, so 4.99 km saved as miles still counts as 5.
  return dayTotal >= saved - 1e-6
}

/** The Widgets screen's groups, in order. */
export const HABIT_GROUPS: { name: string; habits: HabitId[] }[] = [
  { name: 'Learning', habits: ['code', 'spanish', 'reading', 'finance', 'leetcode', 'github'] },
  { name: 'Games', habits: ['chess'] },
  { name: 'Body', habits: ['gym', 'run', 'weight', 'meals', 'sleep'] },
  { name: 'Life', habits: ['screen', 'classes'] },
]
