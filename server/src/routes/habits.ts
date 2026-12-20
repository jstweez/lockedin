import { and, asc, eq, max } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/index.js'
import { habits } from '../db/schema.js'
import { HABIT_KEYS, STARTER_HABITS } from '../habits.js'
import { requireUser, type SignedIn } from '../middleware/requireUser.js'
import { valid } from '../middleware/valid.js'

const keyParam = z.object({ key: z.enum(HABIT_KEYS) })

// Only what's sent changes. A target amount of null goes back to the app's default for the habit.
const habitChanges = z
  .object({
    active: z.boolean(),
    targetDays: z.number().int().min(1).max(7),
    targetAmount: z.number().positive().max(100_000).nullable(),
  })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Nothing to change')

/** The columns the app sees, with the habit as its key. */
const habitColumns = {
  habit: habits.key,
  active: habits.active,
  targetDays: habits.targetDays,
  targetAmount: habits.targetAmount,
}

/** Gives someone the starter habits they don't have a row for yet. Ones they removed keep their row, so they stay removed. */
async function addStarterHabits(userId: string) {
  const have = await db.select({ key: habits.key }).from(habits).where(eq(habits.userId, userId))
  const keys = new Set(have.map((row) => row.key))
  const missing = STARTER_HABITS.filter((key) => !keys.has(key))
  if (missing.length === 0) return
  const offset = have.length
  await db
    .insert(habits)
    .values(missing.map((key, i) => ({ userId, key, position: offset + i })))
    .onConflictDoNothing()
}

export const habitsRoute = new Hono<SignedIn>()
  // Everything here is the signed-in person's own habits.
  .use(requireUser)
  /** GET /api/habits: every habit you have a row for, in your order, including removed ones. */
  .get('/', async (c) => {
    const userId = c.get('userId')
    await addStarterHabits(userId)
    const list = await db
      .select(habitColumns)
      .from(habits)
      .where(eq(habits.userId, userId))
      .orderBy(asc(habits.position), asc(habits.createdAt))
    return c.json(list)
  })

  /**
   * PUT /api/habits/:key: add or remove a habit, or change its weekly target.
   * Adds the row at the end of your list if it's new to you. Returns the saved habit.
   */
  .put('/:key', valid('param', keyParam), valid('json', habitChanges), async (c) => {
    const userId = c.get('userId')
    const { key } = c.req.valid('param')
    const changes = c.req.valid('json')

    const [{ last }] = await db
      .select({ last: max(habits.position) })
      .from(habits)
      .where(eq(habits.userId, userId))
    await db
      .insert(habits)
      .values({ userId, key, position: (last ?? -1) + 1, ...changes })
      .onConflictDoUpdate({ target: [habits.userId, habits.key], set: changes })

    const [saved] = await db
      .select(habitColumns)
      .from(habits)
      .where(and(eq(habits.userId, userId), eq(habits.key, key)))
    return c.json(saved)
  })
