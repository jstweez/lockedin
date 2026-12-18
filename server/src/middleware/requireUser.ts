import { createMiddleware } from 'hono/factory'
import { auth } from '../auth.js'

export type SignedIn = { Variables: { userId: string } }

/** Lets the request through only if someone is signed in, and tells the route who. */
export const requireUser = createMiddleware<SignedIn>(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session) return c.json({ error: 'Sign in first' }, 401)
  c.set('userId', session.user.id)
  await next()
})
