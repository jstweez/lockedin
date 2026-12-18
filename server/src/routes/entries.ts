import { zValidator } from '@hono/zod-validator'
import { and, desc, eq, gte, lt, max } from 'drizzle-orm'
import { Hono } from 'hono'
import { type ZodType, z } from 'zod'
import { db } from '../db/index.js'
import { entries, habits } from '../db/schema.js'
import { HABIT_KEYS, type HabitKey } from '../habits.js'
import { requireUser, type SignedIn } from '../middleware/requireUser.js'

// A little slack for a phone clock that runs slightly ahead of the server's.
const CLOCK_SLACK = 5 * 60 * 1000

const amount = z.number().positive().max(100_000)
const note = z.string().trim().max(280)
const loggedAt = z.coerce
  .date()
  .refine((date) => date.getTime() <= Date.now() + CLOCK_SLACK, 'cannot be in the future')

const newEntry = z.object({
  // The app makes the id itself, so the entry keeps the same id from the moment it's logged.
  id: z.uuid().optional(),
  habit: z.enum(HABIT_KEYS),
  amount,
  note: note.optional(),
  loggedAt,
})

// Only what's sent changes. A note of null or "" clears it.
const entryChanges = z
  .object({ amount, note: note.nullable(), loggedAt })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Nothing to change')

const range = z.object({ from: z.coerce.date().optional(), to: z.coerce.date().optional() })
const idParam = z.object({ id: z.uuid() })

/** Checks part of the request, answering 400 with the first problem in plain words if it's wrong. */
function valid<T extends ZodType, Target extends 'json' | 'query' | 'param'>(target: Target, schema: T) {
  return zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const issue = result.error.issues[0]
      const field = issue.path.join('.')
      return c.json({ error: field ? `${field}: ${issue.message}` : issue.message }, 400)
    }
  })
}

/** The columns the app sees, with the habit as its key rather than its row id. */
const entryColumns = {
  id: entries.id,
  habit: habits.key,
  amount: entries.amount,
  note: entries.note,
  loggedAt: entries.loggedAt,
}

/** The habit's row for this person, adding it to their habits if it's new to them. */
async function habitRowId(userId: string, key: HabitKey): Promise<string> {
  const [found] = await db
    .select({ id: habits.id })
    .from(habits)
    .where(and(eq(habits.userId, userId), eq(habits.key, key)))
  if (found) return found.id

  const [{ last }] = await db
    .select({ last: max(habits.position) })
    .from(habits)
    .where(eq(habits.userId, userId))
  const [added] = await db
    .insert(habits)
    .values({ userId, key, position: (last ?? -1) + 1 })
    // Two requests at once could both add it; the second one just finds it.
    .onConflictDoUpdate({ target: [habits.userId, habits.key], set: { key } })
    .returning({ id: habits.id })
  return added.id
}

/** One entry as the app sees it, or undefined if it isn't this person's. */
async function findEntry(userId: string, id: string) {
  const [entry] = await db
    .select(entryColumns)
    .from(entries)
    .innerJoin(habits, eq(entries.habitId, habits.id))
    .where(and(eq(entries.id, id), eq(entries.userId, userId)))
  return entry
}

export const entriesRoute = new Hono<SignedIn>()
  // Everything here is the signed-in person's own entries.
  .use(requireUser)
  /** GET /api/entries?from=&to=: your entries, newest first, optionally between two times. */
  .get('/', valid('query', range), async (c) => {
    const userId = c.get('userId')
    const { from, to } = c.req.valid('query')
    const list = await db
      .select(entryColumns)
      .from(entries)
      .innerJoin(habits, eq(entries.habitId, habits.id))
      .where(
        and(
          eq(entries.userId, userId),
          from && gte(entries.loggedAt, from),
          to && lt(entries.loggedAt, to),
        ),
      )
      .orderBy(desc(entries.loggedAt))
    return c.json(list)
  })

  /** POST /api/entries: log something. Returns the saved entry. */
  .post('/', valid('json', newEntry), async (c) => {
    const userId = c.get('userId')
    const { id, habit, amount, note, loggedAt } = c.req.valid('json')
    const habitId = await habitRowId(userId, habit)
    const [saved] = await db
      .insert(entries)
      .values({ id, userId, habitId, amount, note: note || null, loggedAt })
      .onConflictDoNothing()
      .returning({ id: entries.id })
    if (!saved) return c.json({ error: 'An entry with this id already exists' }, 409)
    return c.json(await findEntry(userId, saved.id), 201)
  })

  /** PATCH /api/entries/:id: change the amount, note or time. Returns the updated entry. */
  .patch('/:id', valid('param', idParam), valid('json', entryChanges), async (c) => {
    const userId = c.get('userId')
    const { id } = c.req.valid('param')
    const { note, ...rest } = c.req.valid('json')
    const changes = note === undefined ? rest : { ...rest, note: note || null }
    const updated = await db
      .update(entries)
      .set(changes)
      .where(and(eq(entries.id, id), eq(entries.userId, userId)))
      .returning({ id: entries.id })
    if (updated.length === 0) return c.json({ error: 'Entry not found' }, 404)
    return c.json(await findEntry(userId, id))
  })

  /** DELETE /api/entries/:id */
  .delete('/:id', valid('param', idParam), async (c) => {
    const userId = c.get('userId')
    const { id } = c.req.valid('param')
    const deleted = await db
      .delete(entries)
      .where(and(eq(entries.id, id), eq(entries.userId, userId)))
      .returning({ id: entries.id })
    if (deleted.length === 0) return c.json({ error: 'Entry not found' }, 404)
    return c.body(null, 204)
  })
