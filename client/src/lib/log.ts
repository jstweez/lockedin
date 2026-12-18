import { createContext, useContext } from 'react'
import type { HabitId } from './habits'

/** Opens the Log sheet, on a habit if you pass one. */
export type OpenLog = (habit?: HabitId) => void

export const LogContext = createContext<OpenLog | null>(null)

/** Opens the Log sheet from any page. Only works inside LogProvider. */
export function useOpenLog(): OpenLog {
  const openLog = useContext(LogContext)
  if (!openLog) throw new Error('useOpenLog needs a LogProvider above it')
  return openLog
}
