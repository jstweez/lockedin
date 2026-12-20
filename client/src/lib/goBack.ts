import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

// The page at each step of the browser's history, since the browser doesn't say what's there.
const pages: (string | undefined)[] = []

/** React Router numbers each step of the history, starting from 0. */
function currentStep(): number {
  return (window.history.state as { idx?: number } | null)?.idx ?? 0
}

/** Remembers which pages you came through, for useGoBack. Used once, in AppLayout. */
export function useRememberPages() {
  const { key, pathname } = useLocation()
  useEffect(() => {
    pages[currentStep()] = pathname
  }, [key, pathname])
}

/**
 * Goes back to a page, such as from Units to Settings. If that's where you came from, it's the same as the
 * phone's own back, so using that next doesn't reopen the page you just left. If not, such as Widgets opened
 * from the menu, the page takes this one's place.
 */
export function useGoBack() {
  const navigate = useNavigate()
  return useCallback(
    (to: string) => {
      const step = currentStep()
      if (step > 0 && pages[step - 1] === to) void navigate(-1)
      else void navigate(to, { replace: true })
    },
    [navigate],
  )
}
