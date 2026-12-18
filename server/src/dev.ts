import { serve } from '@hono/node-server'
import app from './index.js'

// Runs the API on your own computer, for bun run dev. Vercel doesn't use this file.
const port = Number(process.env.PORT ?? 3001)

serve({ fetch: app.fetch, port, hostname: 'localhost' }, () => {
  console.log(`API running on http://localhost:${port}/api`)
})
