import { useCallback, useState } from 'react'
import { useLocation } from 'react-router'
import { EntriesProvider } from '../../lib/EntriesProvider'
import { useRememberPages } from '../../lib/goBack'
import { HabitsProvider } from '../../lib/HabitsProvider'
import { MenuContext } from '../../lib/menu'
import { SettingsProvider } from '../../lib/SettingsProvider'
import { LogProvider } from '../log/LogProvider'
import { PageStack } from './PageStack'
import { PAGES } from './pages'
import { Sidebar } from './Sidebar'
import { useSwipeRight } from './useSwipeRight'

/** Wraps every signed-in page. PageStack shows the current one. */
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  useRememberPages()
  const openMenu = useCallback(() => setMenuOpen(true), [])
  // On the main pages, the ones with the menu button, a swipe right opens the sidebar too.
  const { pathname } = useLocation()
  useSwipeRight(openMenu, !menuOpen && PAGES.some((page) => page.to === pathname))

  return (
    <SettingsProvider>
      <HabitsProvider>
        <EntriesProvider>
          <LogProvider>
            <MenuContext value={openMenu}>
              <PageStack />
              {/* Here rather than in the page, so it can finish sliding away after a link changes the page. */}
              {menuOpen && <Sidebar onClose={() => setMenuOpen(false)} />}
            </MenuContext>
          </LogProvider>
        </EntriesProvider>
      </HabitsProvider>
    </SettingsProvider>
  )
}
