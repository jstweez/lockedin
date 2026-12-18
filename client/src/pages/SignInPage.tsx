import { Link } from 'react-router'
import { css, cx } from 'styled-system/css'
import { ConnectingSheet } from '../components/auth/ConnectingSheet'
import { Wordmark } from '../components/ui/Logo'
import { OAuthButton } from '../components/ui/OAuthButton'
import { useSocialSignIn } from '../lib/useSocialSignIn'
import { pressable, rise } from '../components/ui/motion'
import { TextLink } from '../components/ui/TextLink'

const page = css({
  minHeight: '100dvh',
  maxWidth: '430px',
  marginInline: 'auto',
  display: 'flex',
  flexDirection: 'column',
})


const header = css({
  display: 'flex',
  justifyContent: 'center',
  paddingTop: 'max(22px, env(safe-area-inset-top))',
  paddingInline: '22px',
})


// The logo goes back to the landing page.
const home = css({ display: 'flex', borderRadius: '12px' })

const main = css({ flex: 1, display: 'flex', flexDirection: 'column', paddingInline: '24px' })
const middle = css({ marginBlock: 'auto', display: 'flex', flexDirection: 'column' })
const intro = css({ display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'center' })
const title = css({
  fontFamily: 'serif',
  fontSize: '32px',
  fontWeight: 500,
  lineHeight: 1.2,
  letterSpacing: '-.01em',
  whiteSpace: 'nowrap',
})
const subtitle = css({ color: 'subtle', fontSize: '15px', lineHeight: 1.2, whiteSpace: 'nowrap' })
const buttons = css({ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '12px' })
const finePrint = css({ marginTop: '18px', textAlign: 'center', color: 'muted', fontSize: '12px', lineHeight: 1.5 })
const footer = css({
  marginTop: 'auto',
  paddingTop: '20px',
  paddingBottom: 'calc(38px + env(safe-area-inset-bottom))',
  textAlign: 'center',
  color: 'subtle',
  fontSize: '14px',
})

const COPY = {
  'sign-in': {
    title: 'Welcome back',
    subtitle: 'Pick up your streak where you left it.',
    action: 'Continue with',
    switchText: 'New to LockedIn?',
    switchLink: 'Create an account',
    switchTo: '/sign-up',
  },
  'sign-up': {
    title: 'Create your account',
    subtitle: 'Free. Pick a username after you connect.',
    action: 'Sign up with',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchTo: '/sign-in',
  },
}

/** Welcome back and Create your account: the same screen with different words. */
export function SignInPage({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const copy = COPY[mode]
  const { connecting, start, close } = useSocialSignIn()

  return (
    <div className={page}>
      <header className={`${rise} ${header}`}>
        <Link to="/" className={cx(pressable, home)} aria-label="LockedIn home">
          <Wordmark />
        </Link>
      </header>

      <main className={main}>
        <div className={middle}>
          <div className={`${rise} ${intro}`} style={{ animationDelay: '.04s' }}>
            <h1 className={title}>{copy.title}</h1>
            <p className={subtitle}>{copy.subtitle}</p>
          </div>
          <div className={`${rise} ${buttons}`} style={{ animationDelay: '.08s' }}>
            <OAuthButton provider="google" onClick={() => start('google')}>
              {copy.action} Google
            </OAuthButton>
            <OAuthButton provider="github" onClick={() => start('github')}>
              {copy.action} GitHub
            </OAuthButton>
          </div>
          <p className={`${rise} ${finePrint}`} style={{ animationDelay: '.12s' }}>
            No passwords. We only get your name, email and photo.
            <br />
            By continuing you agree to the Terms and Privacy Policy.
          </p>
        </div>
        <p className={`${rise} ${footer}`} style={{ animationDelay: '.16s' }}>
          {copy.switchText}{' '}
          <TextLink to={copy.switchTo} replace>
            {copy.switchLink}
          </TextLink>
        </p>
      </main>

      {connecting && (
        <ConnectingSheet
          provider={connecting.provider}
          failed={connecting.failed}
          onRetry={() => start(connecting.provider)}
          onSwitch={start}
          onClose={close}
        />
      )}
    </div>
  )
}
