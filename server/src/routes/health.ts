import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { db } from '../db/index.js'

/** GET /api/health: is the server up, and can it reach the database */
export const health = new Hono().get('/', async (c) => {
  try {
    await db.execute(sql`select 1`)
    return c.json({ ok: true, database: true })
  } catch (error) {
    console.error('Database check failed:', error)
    return c.json({ ok: false, database: false }, 503)
  }
})
