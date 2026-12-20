import { api } from './api'
import type { Entry } from './entries'
import type { HabitId } from './habits'

/** An entry as the server sends it: the time as text, and no note as null. */
type EntryJson = { id: string; habit: HabitId; amount: number; note: string | null; loggedAt: string }

function fromJson(json: EntryJson): Entry {
  return {
    id: json.id,
    habit: json.habit,
    amount: json.amount,
    note: json.note ?? undefined,
    loggedAt: new Date(json.loggedAt),
  }
}

/** Your entries, newest first: from a time, before a time, and for one habit, each only if given. */
export async function fetchEntries({ from, to, habit }: { from?: Date; to?: Date; habit?: HabitId }): Promise<Entry[]> {
  const query = new URLSearchParams()
  if (from) query.set('from', from.toISOString())
  if (to) query.set('to', to.toISOString())
  if (habit) query.set('habit', habit)
  const list = await api<EntryJson[]>(`/entries?${query}`)
  return list.map(fromJson)
}

export async function createEntry(entry: Entry): Promise<Entry> {
  const saved = await api<EntryJson>('/entries', {
    method: 'POST',
    body: JSON.stringify({ ...entry, loggedAt: entry.loggedAt.toISOString() }),
  })
  return fromJson(saved)
}

/** Saves a changed amount, note or time. A missing note clears it. */
export async function saveEntry(entry: Entry): Promise<Entry> {
  const saved = await api<EntryJson>(`/entries/${entry.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ amount: entry.amount, note: entry.note ?? null, loggedAt: entry.loggedAt.toISOString() }),
  })
  return fromJson(saved)
}

export async function removeEntry(id: string): Promise<void> {
  await api<void>(`/entries/${id}`, { method: 'DELETE' })
}
