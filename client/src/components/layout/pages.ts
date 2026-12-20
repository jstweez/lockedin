import { GridIcon, HomeIcon, PersonIcon, WidgetsIcon } from '../ui/icons'

/** The main pages, in the order the tab bar and the sidebar show them. */
export const PAGES = [
  { to: '/today', label: 'Today', icon: HomeIcon },
  { to: '/progress', label: 'Progress', icon: GridIcon },
  { to: '/profile', label: 'Profile', icon: PersonIcon },
]

/** More pages in the sidebar only, under the main ones. */
export const MORE_PAGES = [{ to: '/settings/widgets', label: 'Widgets', icon: WidgetsIcon }]
