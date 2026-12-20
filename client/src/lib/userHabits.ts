import { createContext, useContext } from 'react'
import { type HabitId, TARGETS } from './habits'

/** One of your habits: whether you track it, and its weekly target. */
export type HabitSettings = {
  habit: HabitId
  /** Shown on Today and in the Log sheet. A removed habit keeps its entries. */
  active: boolean
  /** Days a week you aim to hit it, from 1 to 7. */
  targetDays: number
  /** How much a day counts as hitting it, in the saved unit. Empty means the habit's default. */
  targetAmount: number | null
}

export type HabitChanges = Partial<Omit<HabitSettings, 'habit'>>

export type UserHabits = {
  /** Whether your habits have come back from the server yet. */
  status: 'loading' | 'ready' | 'error'
  /** The habits you track, in your order. */
  tracked: HabitId[]
  /** One habit's settings, with defaults for a habit you've never had. */
  settingsFor: (habit: HabitId) => HabitSettings
  /** Tries loading them again, such as after an error. */
  reload: () => void
  /** Saves a change straight away, such as adding a widget or a new target. */
  save: (habit: HabitId, changes: HabitChanges) => void
}

export const UserHabitsContext = createContext<UserHabits | null>(null)

/** Your habits and their targets, plus a way to change them. Only works inside HabitsProvider. */
export function useUserHabits(): UserHabits {
  const habits = useContext(UserHabitsContext)
  if (!habits) throw new Error('useUserHabits needs a HabitsProvider above it')
  return habits
}

/** The habit's daily target amount in the saved unit, with its default filled in. */
export function targetAmount(settings: HabitSettings): number {
  return settings.targetAmount ?? TARGETS[settings.habit].amount
}
