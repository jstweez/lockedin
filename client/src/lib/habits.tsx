import type { ReactNode } from 'react'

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
  color: string
  /** Counts toward the Focus total on Today. */
  focus: boolean
  /** How an amount is written, such as "45 min" or "3 games". */
  unit: { one: string; many: string }
  /** A short label, or the lines of an outline icon (drawn on a 24 by 24 grid). */
  glyph: { text: string } | { paths: ReactNode }
}

const MIN = { one: 'min', many: 'min' }

export const HABITS: Record<HabitId, Habit> = {
  code: { name: 'Programming', color: '#3d7bf0', focus: true, unit: MIN, glyph: { text: '</>' } },
  spanish: { name: 'Spanish', color: '#f0663a', focus: true, unit: MIN, glyph: { text: 'Es' } },
  chess: {
    name: 'Chess',
    color: '#4fae5c',
    focus: false,
    unit: { one: 'game', many: 'games' },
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
    name: 'Weight',
    color: '#8e6cef',
    focus: false,
    unit: { one: 'lb', many: 'lb' },
    glyph: { text: 'lb' },
  },
  meals: {
    name: 'Meals',
    color: '#f08c2e',
    focus: false,
    unit: { one: 'meal', many: 'meals' },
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

/** Writes an amount with its unit, such as "45 min" or "1 game". */
export function formatAmount(habit: Habit, amount: number): string {
  return `${amount} ${amount === 1 ? habit.unit.one : habit.unit.many}`
}
