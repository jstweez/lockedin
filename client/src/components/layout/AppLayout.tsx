import { useCallback, useState } from 'react'
import { Outlet } from 'react-router'
import { css } from 'styled-system/css'
import { EntriesProvider } from '../../lib/EntriesProvider'
import { MenuContext } from '../../lib/menu'
import { LogProvider } from '../log/LogProvider'
import { Sidebar } from './Sidebar'
import { TabBar } from './TabBar'

const page = css({
  minHeight: 'dvh',
  maxWidth: '430px',
  marginInline: 'auto',
  paddingBottom: '108px',
})

/** Wraps every signed-in page. The current page renders where <Outlet /> is. */
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = useCallback(() => setMenuOpen(true), [])

  return (
    <EntriesProvider>
      <LogProvider>
        <MenuContext value={openMenu}>
          <div className={page}>
            <Outlet />
            <TabBar />
          </div>
          {/* Here rather than in the page, so it can finish sliding away after a link changes the page. */}
          {menuOpen && <Sidebar onClose={() => setMenuOpen(false)} />}
        </MenuContext>
      </LogProvider>
    </EntriesProvider>
  )
}
