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
  // Everything from before the last week. Logging only ever changes the last week.
  const [earlier, setEarlier] = useState<Entry[]>([])
  const [status, setStatus] = useState<Entries['status']>('loading')
  const [since] = useState(loadFrom)
  // Saves run one after another, so an edit never reaches the server before the entry itself.
  const saving = useRef<Promise<unknown>>(Promise.resolve())

  const load = useCallback(
    () =>
      // Both at once, and ready together, so a streak never shows 7 days before the rest of it arrives.
      Promise.all([fetchEntries({ from: since }), fetchEntries({ to: since })]).then(
        ([recent, older]) => {
          setEntries(recent)
          setEarlier(older)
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

  const history = useMemo(
    () => [...entries, ...earlier].sort((a, b) => b.loggedAt.getTime() - a.loggedAt.getTime()),
    [entries, earlier],
  )

  const value = useMemo<Entries>(
    () => ({
      entries,
      since,
      history,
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
    [entries, since, history, status, reload, save],
  )

  return <EntriesContext value={value}>{children}</EntriesContext>
}
