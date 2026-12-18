import { GridIcon, HomeIcon, PersonIcon } from '../ui/icons'

/** The main pages, in the order the tab bar and the sidebar show them. */
export const PAGES = [
  { to: '/today', label: 'Today', icon: HomeIcon },
  { to: '/progress', label: 'Progress', icon: GridIcon },
  { to: '/profile', label: 'Profile', icon: PersonIcon },
]
