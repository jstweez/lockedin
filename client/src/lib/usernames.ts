/** Usernames are 3 to 20 letters, numbers, dots and underscores. The server checks the same. */
export const USERNAME_MIN = 3
export const USERNAME_MAX = 20
const ALLOWED = /^[a-z0-9_.]+$/

/** What's wrong with a username, in words, or undefined if it's fine. */
export function usernameProblem(name: string): string | undefined {
  if (name.length < USERNAME_MIN) return `At least ${USERNAME_MIN} characters`
  if (name.length > USERNAME_MAX) return `${USERNAME_MAX} characters at most`
  if (!ALLOWED.test(name)) return 'Only letters, numbers, dots and underscores'
  return undefined
}

/** A few usernames to suggest, made from someone's name and email. */
export function usernameIdeas(name: string, email: string): string[] {
  const words = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // é to e
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
  const [first = '', ...rest] = words
  const last = rest.at(-1) ?? ''
  const fromEmail = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_.]/g, '')
  const year = String(new Date().getFullYear()).slice(2)

  const ideas = [
    fromEmail,
    first + last,
    first,
    last && `${first}.${last}`,
    last && `${first}_${last}`,
    first && `${first}.locks`,
    first && `${first}${year}`,
  ]
  return [...new Set(ideas)].filter((idea) => idea && !usernameProblem(idea))
}
