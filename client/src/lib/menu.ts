import { createContext, useContext } from 'react'

export const MenuContext = createContext<(() => void) | null>(null)

/** Opens the sidebar. Only works on pages inside AppLayout. */
export function useOpenMenu(): () => void {
  const openMenu = useContext(MenuContext)
  if (!openMenu) throw new Error('useOpenMenu needs an AppLayout above it')
  return openMenu
}
