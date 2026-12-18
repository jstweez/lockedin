import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { authClient, type Provider } from './auth'

// The name Better Auth gives its sign-in popup. Opening this name again finds the same window.
const POPUP_NAME = 'better-auth-oauth'

// Once the popup is gone, or looks gone, how often to check whether they're signed in, and for how long.
const CHECK_EVERY = 1000 // milliseconds
const CHECK_FOR = 5 * 60 * 1000
// Back on this page for this many checks without being signed in means they closed the popup.
const CHECKS_BEFORE_FAILED = 3

export type Connecting = { provider: Provider; failed: boolean }

function isProvider(value: string | null): value is Provider {
  return value === 'google' || value === 'github'
}

/**
 * Signs in with Google or GitHub in a popup window over the app (a new tab on a phone), so the
 * app's page and address never change. Once the popup finishes, the session updates and the
 * pages move on by themselves. If the browser blocks popups, the whole page goes to Google or
 * GitHub instead and comes back; coming back with ?with=…&error=… starts out failed.
 */
export function useSocialSignIn() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const returnedWith = params.get('with')

  const [connecting, setConnecting] = useState<Connecting | null>(() =>
    isProvider(returnedWith) && params.has('error') ? { provider: returnedWith, failed: true } : null,
  )
  // Goes up with every try and every Cancel, so an older try knows to stop.
  const attempts = useRef(0)
  // True while the popup is open, waiting for them to finish.
  const popupOpen = useRef(false)

  // The fallback when popups are blocked: the whole page goes to the provider and comes back.
  const redirect = useCallback(
    async (provider: Provider) => {
      const attempt = attempts.current
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: '/today',
        newUserCallbackURL: '/username',
        // Better Auth adds ?error=… to this if the sign in doesn't work.
        errorCallbackURL: `${pathname}?with=${provider}`,
      })
      if (error && attempt === attempts.current) setConnecting({ provider, failed: true })
    },
    [pathname],
  )

  /**
   * Waits for the session itself instead of trusting the popup. Google and GitHub can cut the
   * link between the two windows for security. The popup then looks closed while it's still
   * open, and can't report back when it's done.
   */
  const waitForSession = useCallback(async (provider: Provider, attempt: number) => {
    const until = Date.now() + CHECK_FOR
    let checksHere = 0
    while (Date.now() < until) {
      const { data } = await authClient.getSession()
      if (attempt !== attempts.current) return
      if (data) {
        // Tells useSession, and RouteGuards goes to Today or Pick your username.
        authClient.$store.notify('$sessionSignal')
        return
      }
      // While they're in the popup, this page doesn't have focus. Keeps checking even after
      // saying it failed, in case they only clicked back here for a moment.
      checksHere = document.hasFocus() ? checksHere + 1 : 0
      if (checksHere === CHECKS_BEFORE_FAILED) setConnecting({ provider, failed: true })
      await new Promise((resolve) => setTimeout(resolve, CHECK_EVERY))
      if (attempt !== attempts.current) return
    }
    setConnecting({ provider, failed: true })
  }, [])

  // Runs straight from the button press: browsers only allow a popup opened by a tap or click.
  const start = useCallback(
    async (provider: Provider) => {
      const attempt = ++attempts.current
      setConnecting({ provider, failed: false })
      popupOpen.current = true
      const { error } = await authClient.signIn.popup({ provider, callbackURL: '/today' })
      if (attempt !== attempts.current) return
      popupOpen.current = false
      if (!error) return // Signed in. The session changing takes the page to Today or Pick your username.
      if (error.code === 'POPUP_BLOCKED') {
        void redirect(provider)
      } else if (error.code === 'POPUP_CLOSED') {
        void waitForSession(provider, attempt)
      } else {
        console.error('Signing in failed:', error)
        setConnecting({ provider, failed: true })
      }
    },
    [redirect, waitForSession],
  )

  const close = useCallback(() => {
    attempts.current += 1
    // Cancel closes the popup too. Opening its name again finds that window rather than a new one.
    if (popupOpen.current) window.open('', POPUP_NAME)?.close()
    popupOpen.current = false
    setConnecting(null)
    // Drop ?with=…&error=… so a refresh doesn't show the error again.
    if (params.has('error')) navigate(pathname, { replace: true })
  }, [navigate, params, pathname])

  // Leaving the page stops the checks.
  useEffect(
    () => () => {
      attempts.current += 1
    },
    [],
  )

  // Coming back with the browser's back button after the fallback restores the page as it was,
  // sheet and all. They didn't finish, so say so.
  useEffect(() => {
    function restored(event: PageTransitionEvent) {
      if (event.persisted) setConnecting((now) => now && { ...now, failed: true })
    }
    window.addEventListener('pageshow', restored)
    return () => window.removeEventListener('pageshow', restored)
  }, [])

  return { connecting, start, close }
}
