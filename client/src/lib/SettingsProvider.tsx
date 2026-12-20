import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api'
import { applySettings, DEFAULT_SETTINGS, type Settings, SettingsContext, type SettingsState } from './settings'

/** Loads your settings from the server and saves every change back to it. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [ready, setReady] = useState(false)
  // Saves run one after another, so the server ends up with the last change.
  const saving = useRef<Promise<unknown>>(Promise.resolve())

  const show = useCallback((next: Settings) => {
    applySettings(next)
    setSettings(next)
  }, [])

  useEffect(() => {
    api<Settings>('/settings')
      .then(show, (error: unknown) => console.error('Loading settings failed:', error))
      // If they didn't load, the defaults are better than no page at all.
      .finally(() => setReady(true))
  }, [show])

  const value = useMemo<SettingsState>(
    () => ({
      settings,
      ready,
      update: (changes) => {
        show({ ...settings, ...changes })
        saving.current = saving.current
          .then(() => api<Settings>('/settings', { method: 'PATCH', body: JSON.stringify(changes) }))
          .catch((error: unknown) => {
            console.error('Saving settings failed, reloading them:', error)
            return api<Settings>('/settings').then(show)
          })
      },
    }),
    [settings, ready, show],
  )

  return <SettingsContext value={value}>{children}</SettingsContext>
}
