import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { css } from 'styled-system/css'
import { Button } from '../components/ui/Button'
import { ChipGroup } from '../components/ui/ChipGroup'
import { IconButton } from '../components/ui/IconButton'
import { ChevronLeftIcon, GitHubIcon, GoogleIcon } from '../components/ui/icons'
import { type FieldStatus, TextField } from '../components/ui/TextField'
import { authClient, type Provider } from '../lib/auth'
import { useUser } from '../lib/user'
import { USERNAME_MAX, USERNAME_MIN, usernameIdeas, usernameProblem } from '../lib/usernames'
import { rise } from '../components/ui/motion'

// Waits for a pause in typing before asking the server if the name is free.
const CHECK_DELAY = 300 // milliseconds
const IDEAS_SHOWN = 5

const page = css({
  minHeight: '100dvh',
  maxWidth: '430px',
  marginInline: 'auto',
  display: 'flex',
  flexDirection: 'column',
})

const top = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingTop: 'max(18px, env(safe-area-inset-top))',
  paddingInline: '18px',
})
const connected = css({ display: 'flex', alignItems: 'center', gap: '8px', color: 'subtle', fontSize: '13px' })
const providerDot = css({
  width: '22px',
  height: '22px',
  borderRadius: '11px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})
const spacer = css({ width: '44px' })

const main = css({ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '34px', paddingInline: '24px' })
const title = css({
  fontFamily: 'serif',
  fontSize: '34px',
  fontWeight: 500,
  lineHeight: 1.2,
  letterSpacing: '-.01em',
  whiteSpace: 'nowrap',
})
const lead = css({ marginTop: '8px', color: 'subtle', fontSize: '15px', lineHeight: 1.5 })
const fieldWrap = css({ marginTop: '30px' })
const ideasWrap = css({ marginTop: '26px' })
const ideasLabel = css({ marginBottom: '10px', marginLeft: '4px', color: 'muted', fontSize: '13px' })
const rules = css({
  marginTop: '26px',
  paddingInline: '4px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  color: 'muted',
  fontSize: '13px',
})
const bottom = css({ marginTop: 'auto', paddingTop: '20px', paddingBottom: 'calc(40px + env(safe-area-inset-bottom))' })

type Check = { name: string; status: FieldStatus; message: string }

async function isAvailable(username: string): Promise<boolean> {
  const { data } = await authClient.isUsernameAvailable({ username })
  return data?.available ?? false
}

/** Shown once, right after signing up: pick the name for your public page. */
export function UsernamePage() {
  const user = useUser()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [ideas, setIdeas] = useState<string[]>([])
  const [check, setCheck] = useState<Check>({ name: '', status: 'idle', message: '' })
  const [provider, setProvider] = useState<Provider>()
  const [claiming, setClaiming] = useState(false)

  // Which site they signed in with, for "Connected as".
  useEffect(() => {
    void authClient.listAccounts().then(({ data }) => {
      const id = data?.[0]?.providerId
      if (id === 'google' || id === 'github') setProvider(id)
    })
  }, [])

  // Suggest only names that are still free, and start with the first one.
  useEffect(() => {
    let current = true
    const candidates = usernameIdeas(user.name, user.email)
    void Promise.all(candidates.map(isAvailable)).then((free) => {
      if (!current) return
      const available = candidates.filter((_, i) => free[i]).slice(0, IDEAS_SHOWN)
      setIdeas(available)
      if (available[0]) setName((typed) => typed || available[0])
    })
    return () => {
      current = false
    }
  }, [user.name, user.email])

  // A name that breaks the rules says so straight away. One that doesn't is checked with the server.
  const problem = usernameProblem(name)

  useEffect(() => {
    if (problem) return
    let current = true
    const timer = setTimeout(() => {
      void isAvailable(name).then((free) => {
        if (!current) return
        setCheck(
          free
            ? { name, status: 'ok', message: `lockedin.app/${name} is yours` }
            : { name, status: 'bad', message: `@${name} is taken` },
        )
      })
    }, CHECK_DELAY)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [name, problem])

  let status: FieldStatus = 'idle'
  let message = ''
  if (problem) {
    // Too short isn't wrong yet, just not done.
    status = name.length < USERNAME_MIN ? 'idle' : 'bad'
    message = name ? problem : ''
  } else if (check.name === name) {
    // Only a result for the name in the box counts, not one for something typed earlier.
    status = check.status
    message = check.message
  }

  async function claim() {
    setClaiming(true)
    const { error } = await authClient.updateUser({ username: name })
    setClaiming(false)
    if (error) {
      setCheck({ name, status: 'bad', message: error.code === 'USERNAME_IS_ALREADY_TAKEN' ? `@${name} is taken` : "Couldn't save it. Try again." })
      return
    }
    navigate('/today', { replace: true })
  }

  // Back undoes signing in, so they can pick another account.
  async function back() {
    await authClient.signOut()
    navigate('/sign-up', { replace: true })
  }

  const firstName = user.name.split(' ')[0]

  return (
    <div className={page}>
      <div className={`${rise} ${top}`}>
        <IconButton label="Back" onClick={back}>
          <ChevronLeftIcon />
        </IconButton>
        <span className={connected}>
          {provider && (
            <span className={providerDot} style={{ background: provider === 'google' ? 'white' : '#0d1117' }}>
              {provider === 'google' ? <GoogleIcon size={12} /> : <GitHubIcon size={12} />}
            </span>
          )}
          Connected as {firstName}
        </span>
        <span className={spacer} />
      </div>

      <main className={main}>
        <div className={rise} style={{ animationDelay: '.04s' }}>
          <h1 className={title}>Pick your username</h1>
          <p className={lead}>
            It's your public page and how friends find you. You can change it once every 30 days.
          </p>
        </div>

        <div className={`${rise} ${fieldWrap}`} style={{ animationDelay: '.08s' }}>
          <TextField
            prefix="lockedin.app/"
            aria-label="Username"
            value={name}
            onChange={(event) => setName(event.target.value.toLowerCase().trim())}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && status === 'ok') void claim()
            }}
            maxLength={USERNAME_MAX + 5}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="username"
            spellCheck={false}
            autoFocus
            status={status}
            message={message}
          />
        </div>

        {ideas.length > 0 && (
          <div className={`${rise} ${ideasWrap}`} style={{ animationDelay: '.12s' }}>
            <p className={ideasLabel}>Ideas</p>
            <ChipGroup
              look="pick"
              options={ideas.map((idea) => ({ value: idea, label: `@${idea}` }))}
              selected={name}
              onSelect={setName}
            />
          </div>
        )}

        <ul className={`${rise} ${rules}`} style={{ animationDelay: '.16s' }}>
          <li>
            {USERNAME_MIN} to {USERNAME_MAX} characters
          </li>
          <li>Letters, numbers, dots and underscores</li>
          <li>No spaces</li>
        </ul>

        <div className={bottom}>
          <Button disabled={status !== 'ok' || claiming} onClick={claim}>
            Claim username
          </Button>
        </div>
      </main>
    </div>
  )
}
