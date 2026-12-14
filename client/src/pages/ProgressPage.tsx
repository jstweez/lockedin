import { TopBar } from '../components/layout/TopBar'
import { IconButton } from '../components/ui/IconButton'
import { InfoIcon } from '../components/ui/icons'

export function ProgressPage() {
  return (
    <main>
      <TopBar
        title="Progress"
        action={
          <IconButton label="How your score works">
            <InfoIcon />
          </IconButton>
        }
      />
    </main>
  )
}
