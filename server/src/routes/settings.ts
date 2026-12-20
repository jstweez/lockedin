import { eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { requireUser, type SignedIn } from '../middleware/requireUser.js'
import { valid } from '../middleware/valid.js'

// Only what's sent changes.
const settingsChanges = z
  .object({
    weightUnit: z.enum(['lb', 'kg']),
    distanceUnit: z.enum(['mi', 'km']),
    weekStart: z.enum(['sun', 'mon']),
    timeFormat: z.enum(['12h', '24h']),
  })
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Nothing to change')

/** The settings the app sees. */
const settingsColumns = {
  weightUnit: users.weightUnit,
  distanceUnit: users.distanceUnit,
  weekStart: users.weekStart,
  timeFormat: users.timeFormat,
}

export const settingsRoute = new Hono<SignedIn>()
  .use(requireUser)
  /** GET /api/settings: your units, first day of the week and time format. */
  .get('/', async (c) => {
    const [settings] = await db.select(settingsColumns).from(users).where(eq(users.id, c.get('userId')))
    return c.json(settings)
  })

  /** PATCH /api/settings: change any of them. Returns all of them. */
  .patch('/', valid('json', settingsChanges), async (c) => {
    const [settings] = await db
      .update(users)
      .set(c.req.valid('json'))
      .where(eq(users.id, c.get('userId')))
      .returning(settingsColumns)
    return c.json(settings)
  })
