import { useState } from 'react'
import { TopBar } from '../components/layout/TopBar'
import { FloatingActionButton } from '../components/ui/FloatingActionButton'
import { IconButton } from '../components/ui/IconButton'
import { BellIcon } from '../components/ui/icons'
import { formatDay } from '../lib/dates'

export function TodayPage() {
  const [today] = useState(() => formatDay(new Date()))

  return (
    <main>
      <TopBar
        title="Today"
        subtitle={today}
        action={
          <IconButton label="To-do and reminders" dot>
            <BellIcon />
          </IconButton>
        }
      />
      <FloatingActionButton>Log</FloatingActionButton>
    </main>
  )
}
