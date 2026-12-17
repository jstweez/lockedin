import { type ReactNode, useMemo, useState } from 'react'
import { type Entries, EntriesContext, type Entry } from './entries'
import { TODAY_ENTRIES } from './mockData'

/**
 * Keeps what you log while the app is open. It all resets on refresh for now;
 * sprint 3 saves it to the database instead.
 */
export function EntriesProvider({ children }: { children: ReactNode }) {
  // Add ?empty to the address (/today?empty) to start with nothing logged.
  const [entries, setEntries] = useState<Entry[]>(() =>
    new URLSearchParams(window.location.search).has('empty') ? [] : TODAY_ENTRIES,
  )

  const value = useMemo<Entries>(
    () => ({
      entries,
      addEntry: (entry) => setEntries((all) => [...all, entry]),
      updateEntry: (entry) => setEntries((all) => all.map((old) => (old.id === entry.id ? entry : old))),
      deleteEntry: (id) => setEntries((all) => all.filter((entry) => entry.id !== id)),
    }),
    [entries],
  )

  return <EntriesContext value={value}>{children}</EntriesContext>
}
