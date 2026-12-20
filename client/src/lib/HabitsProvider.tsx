import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api'
import type { HabitId } from './habits'
import { type HabitChanges, type HabitSettings, type UserHabits, UserHabitsContext } from './userHabits'

/**
 * Loads your habits from the server and saves every change back to it.
 * Changes show straight away; if saving fails, the list reloads from the server.
 */
export function HabitsProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<HabitSettings[]>([])
  const [status, setStatus] = useState<UserHabits['status']>('loading')
  // Saves run one after another, so the server ends up with the last change.
  const saving = useRef<Promise<unknown>>(Promise.resolve())

  const load = useCallback(
    () =>
      api<HabitSettings[]>('/habits').then(
        (habits) => {
          setList(habits)
          setStatus('ready')
        },
        (error: unknown) => {
          console.error('Loading habits failed:', error)
          setStatus('error')
        },
      ),
    [],
  )

  useEffect(() => {
    void load()
  }, [load])

  const value = useMemo<UserHabits>(() => {
    const byHabit = new Map(list.map((settings) => [settings.habit, settings]))
    return {
      status,
      reload: () => {
        setStatus('loading')
        void load()
      },
      tracked: list.filter((settings) => settings.active).map((settings) => settings.habit),
      settingsFor: (habit: HabitId) =>
        byHabit.get(habit) ?? { habit, active: false, targetDays: 5, targetAmount: null },
      save: (habit, changes: HabitChanges) => {
        setList((all) =>
          all.some((settings) => settings.habit === habit)
            ? all.map((settings) => (settings.habit === habit ? { ...settings, ...changes } : settings))
            : // New to you: it goes at the end of your list, as on the server.
              [...all, { habit, active: true, targetDays: 5, targetAmount: null, ...changes }],
        )
        saving.current = saving.current
          .then(() => api(`/habits/${habit}`, { method: 'PUT', body: JSON.stringify(changes) }))
          .catch((error: unknown) => {
            console.error('Saving habit failed, reloading habits:', error)
            return load()
          })
      },
    }
  }, [list, status, load])

  return <UserHabitsContext value={value}>{children}</UserHabitsContext>
}
