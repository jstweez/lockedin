import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema.js'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.')
}

const pool = new pg.Pool({ connectionString })

export const db = drizzle(pool, { schema })
