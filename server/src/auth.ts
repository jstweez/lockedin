import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { bearer, oauthPopup, username } from 'better-auth/plugins'
import { db } from './db/index.js'
import * as schema from './db/schema.js'
import { STARTER_HABITS } from './habits.js'

/** A sign-in provider's keys from .env, or nothing if they aren't set yet. */
function provider(id: 'GOOGLE' | 'GITHUB') {
  const clientId = process.env[`${id}_CLIENT_ID`]
  const clientSecret = process.env[`${id}_CLIENT_SECRET`]
  if (!clientId || !clientSecret) {
    console.warn(`${id}_CLIENT_ID or ${id}_CLIENT_SECRET is missing from .env, so that sign in is off.`)
    return undefined
  }
  return { clientId, clientSecret }
}

const google = provider('GOOGLE')
const github = provider('GITHUB')

export const auth = betterAuth({
  // Where the app is opened. Sign in happens through it (Vite sends /api to this server), so
  // the cookie belongs to the app's address. Reads BETTER_AUTH_URL and BETTER_AUTH_SECRET.
  basePath: '/api/auth',
  database: drizzleAdapter(db, { provider: 'pg', schema, usePlural: true }),
  socialProviders: {
    ...(google && { google: { ...google, prompt: 'select_account' } }),
    ...(github && { github }),
  },
  plugins: [
    // Usernames are 3 to 20 letters, numbers, dots and underscores, stored in lowercase.
    username({ minUsernameLength: 3, maxUsernameLength: 20, displayUsername: false }),
    // Google and GitHub open in a popup (a new tab on phones) and hand the session back to
    // the app, so the app's own page never leaves. Better Auth asks for bearer alongside it.
    oauthPopup(),
    bearer(),
  ],
  session: {
    // Stay signed in for 60 days, renewed once a day while the app is used.
    expiresIn: 60 * 60 * 24 * 60,
    updateAge: 60 * 60 * 24,
  },
  account: {
    // Signing in with GitHub and then Google on the same email is one account, not two.
    accountLinking: { enabled: true, trustedProviders: ['google', 'github'] },
  },
  databaseHooks: {
    user: {
      create: {
        // Everyone starts with the same habits. Picking your own comes in sprint 6.
        after: async (user) => {
          await db
            .insert(schema.habits)
            .values(STARTER_HABITS.map((key, position) => ({ userId: user.id, key, position })))
            .onConflictDoNothing()
        },
      },
    },
  },
})
