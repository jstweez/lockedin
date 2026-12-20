import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { addDays, startOfDay } from './dates'
import { type Entries, EntriesContext, type Entry } from './entries'
import { createEntry, fetchEntries, removeEntry, saveEntry } from './entriesApi'

// The When sheet goes back 6 days, so that's as far back as the app needs for now.
const DAYS_LOADED = 7

function loadFrom(): Date {
  return startOfDay(addDays(new Date(), 1 - DAYS_LOADED))
}

/**
 * Loads your entries from the server and saves every change back to it.
 * Changes show straight away; if saving fails, the list reloads from the server.
 */
export function EntriesProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [status, setStatus] = useState<Entries['status']>('loading')
  const [since] = useState(loadFrom)
  // Saves run one after another, so an edit never reaches the server before the entry itself.
  const saving = useRef<Promise<unknown>>(Promise.resolve())

  const load = useCallback(
    () =>
      fetchEntries({ from: since }).then(
        (list) => {
          setEntries(list)
          setStatus('ready')
        },
        (error: unknown) => {
          console.error('Loading entries failed:', error)
          setStatus('error')
        },
      ),
    [since],
  )

  // Once, when the app opens.
  useEffect(() => {
    void load()
  }, [load])

  const save = useCallback(
    (request: () => Promise<unknown>) => {
      saving.current = saving.current.then(request).catch((error: unknown) => {
        console.error('Saving failed, reloading entries:', error)
        return load()
      })
    },
    [load],
  )

  const reload = useCallback(() => {
    setStatus('loading')
    void load()
  }, [load])

  const value = useMemo<Entries>(
    () => ({
      entries,
      since,
      status,
      reload,
      addEntry: (entry) => {
        setEntries((all) => [...all, entry])
        save(() => createEntry(entry))
      },
      updateEntry: (entry) => {
        setEntries((all) => all.map((old) => (old.id === entry.id ? entry : old)))
        save(() => saveEntry(entry))
      },
      deleteEntry: (id) => {
        setEntries((all) => all.filter((entry) => entry.id !== id))
        save(() => removeEntry(id))
      },
    }),
    [entries, since, status, reload, save],
  )

  return <EntriesContext value={value}>{children}</EntriesContext>
}
