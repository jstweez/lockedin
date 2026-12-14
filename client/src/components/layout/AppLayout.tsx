import { Outlet } from 'react-router'
import { css } from 'styled-system/css'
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
    <div className={page}>
      <Outlet />
      <TabBar />
    </div>
  )
}
