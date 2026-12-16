import { useEffect } from 'react'

// How many things are covering the page right now. They can overlap, such as the Logged
// screen fading in while the Log sheet slides away, so the page unlocks after the last one.
let locks = 0

/** Keeps the page behind still while something covers it, such as a sheet. */
export function useLockScroll() {
  useEffect(() => {
    locks += 1
    document.documentElement.style.overflow = 'hidden'
    return () => {
      locks -= 1
      if (locks === 0) document.documentElement.style.overflow = ''
    }
  }, [])
}
