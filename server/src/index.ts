import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { auth } from './auth.js'
import { entriesRoute } from './routes/entries.js'
import { health } from './routes/health.js'

const app = new Hono().basePath('/api')

app.route('/health', health)
// Better Auth answers everything under /api/auth: signing in with Google or GitHub, the session, sign out.
app.on(['GET', 'POST'], '/auth/*', (c) => auth.handler(c.req.raw))
app.route('/entries', entriesRoute)

// Anything unexpected, such as the database being down: log it, and keep the details off the response.
app.onError((error, c) => {
  if (error instanceof HTTPException) return error.getResponse()
  if (error instanceof SyntaxError) return c.json({ error: 'The request body is not valid JSON' }, 400)
  console.error(error)
  return c.json({ error: 'Something went wrong' }, 500)
})

const port = Number(process.env.PORT ?? 3001)

serve({ fetch: app.fetch, port, hostname: 'localhost' }, () => {
  console.log(`API running on http://localhost:${port}/api`)
})
