import { createContext, useContext } from 'react'

/** How you like amounts and times shown, from Settings, Units. */
export type Settings = {
  weightUnit: 'lb' | 'kg'
  distanceUnit: 'mi' | 'km'
  weekStart: 'sun' | 'mon'
  timeFormat: '12h' | '24h'
}

export const DEFAULT_SETTINGS: Settings = { weightUnit: 'lb', distanceUnit: 'mi', weekStart: 'mon', timeFormat: '12h' }

// The signed-in person's settings, for the formatting helpers in dates.ts and habits.tsx,
// so every amount and time on screen doesn't need them passed in. SettingsProvider keeps this current.
let current = DEFAULT_SETTINGS

export function currentSettings(): Settings {
  return current
}

export function applySettings(settings: Settings) {
  current = settings
}

export type SettingsState = {
  settings: Settings
  /** Whether your settings are in yet. Until then, pages would show the defaults, such as lb for someone on kg. */
  ready: boolean
  /** Saves a change straight away. */
  update: (changes: Partial<Settings>) => void
}

export const SettingsContext = createContext<SettingsState | null>(null)

/** Your units, week start and time format. Only works inside SettingsProvider. */
export function useSettings(): SettingsState {
  const state = useContext(SettingsContext)
  if (!state) throw new Error('useSettings needs a SettingsProvider above it')
  return state
}
