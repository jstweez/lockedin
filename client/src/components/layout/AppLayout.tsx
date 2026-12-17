import { Outlet } from 'react-router'
import { css } from 'styled-system/css'
import { EntriesProvider } from '../../lib/EntriesProvider'
import { TabBar } from './TabBar'

const page = css({
  minHeight: 'dvh',
  maxWidth: '430px',
  marginInline: 'auto',
  paddingBottom: '108px',
})

/** Wraps every signed-in page. The current page renders where <Outlet /> is. */
export function AppLayout() {
  return (
    <EntriesProvider>
      <div className={page}>
        <Outlet />
        <TabBar />
      </div>
    </EntriesProvider>
  )
}
