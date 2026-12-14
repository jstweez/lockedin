import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { health } from './routes/health.js'

const app = new Hono().basePath('/api')

app.route('/health', health)

const port = Number(process.env.PORT ?? 3001)

serve({ fetch: app.fetch, port, hostname: 'localhost' }, () => {
  console.log(`API running on http://localhost:${port}/api`)
})
