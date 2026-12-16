import { createContext, useContext } from 'react'

export type SheetControls = {
  /** Slides the sheet away, then runs `then` once it's gone. */
  close: (then?: () => void) => void
}

export const SheetContext = createContext<SheetControls | null>(null)

/** Lets anything inside a Sheet close it, such as the Cancel button. */
export function useSheet(): SheetControls {
  const controls = useContext(SheetContext)
  if (!controls) throw new Error('useSheet only works inside a Sheet')
  return controls
}
