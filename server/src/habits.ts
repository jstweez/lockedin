/** Every habit the app knows, by its key. Matches HabitId in the app. */
export const HABIT_KEYS = [
  'code',
  'spanish',
  'chess',
  'reading',
  'gym',
  'run',
  'finance',
  'weight',
  'meals',
  'sleep',
  'screen',
  'classes',
  'leetcode',
  'github',
] as const

export type HabitKey = (typeof HABIT_KEYS)[number]

/** The habits a new person starts with, in order. Picking habits comes in sprint 6. */
export const STARTER_HABITS: HabitKey[] = ['code', 'spanish', 'chess', 'reading', 'gym', 'run', 'finance', 'weight']
