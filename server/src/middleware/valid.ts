import { zValidator } from '@hono/zod-validator'
import type { ZodType } from 'zod'

/** Checks part of the request, answering 400 with the first problem in plain words if it's wrong. */
export function valid<T extends ZodType, Target extends 'json' | 'query' | 'param'>(target: Target, schema: T) {
  return zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const issue = result.error.issues[0]
      const field = issue.path.join('.')
      return c.json({ error: field ? `${field}: ${issue.message}` : issue.message }, 400)
    }
  })
}
