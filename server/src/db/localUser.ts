import { db } from './index.js'
import { habits, users } from './schema.js'
import { STARTER_HABITS } from '../habits.js'

// Until sign in arrives in sprint 4, everything belongs to one user on this computer.
const LOCAL_USER = { id: 'local', name: 'You', email: 'you@lockedin.local' }

let ready: Promise<string> | undefined

/** The id of the person using the app, creating them and their starter habits the first time. */
export function currentUserId(): Promise<string> {
  ready ??= (async () => {
    await db.insert(users).values(LOCAL_USER).onConflictDoNothing()
    await db
      .insert(habits)
      .values(STARTER_HABITS.map((key, position) => ({ userId: LOCAL_USER.id, key, position })))
      .onConflictDoNothing()
    return LOCAL_USER.id
  })().catch((error: unknown) => {
    // Try again on the next request, such as once the database is back up.
    ready = undefined
    throw error
  })
  return ready
}
