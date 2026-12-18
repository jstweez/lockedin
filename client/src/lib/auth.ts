import { oauthPopupClient, usernameClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

/** Talks to Better Auth on the server, at /api/auth. */
export const authClient = createAuthClient({
  plugins: [usernameClient({ displayUsername: false }), oauthPopupClient()],
})

export type Provider = 'google' | 'github'

export const PROVIDER_NAMES: Record<Provider, string> = { google: 'Google', github: 'GitHub' }

/** Who's signed in, or null, and whether that's still being checked. */
export const useSession = authClient.useSession

/** The signed-in person, as Better Auth sends it. */
export type User = typeof authClient.$Infer.Session.user
