import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { ClockIcon, RouteIcon, ScaleIcon, WeekIcon } from '../components/ui/icons'
import { ListRow } from '../components/ui/ListRow'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { type Settings, useSettings } from '../lib/settings'

const group = css({ marginInline: '22px' })
const footnote = css({ marginTop: '8px', marginInline: '22px', color: '#7d8089', fontSize: '12px', lineHeight: 1.45 })

type Choice<K extends keyof Settings> = {
  key: K
  label: string
  icon: React.ReactNode
  color: string
  options: { value: Settings[K]; label: string }[]
}

const CHOICES = [
  { key: 'weightUnit', label: 'Body weight', icon: <ScaleIcon />, color: '#8e6cef', options: [{ value: 'lb', label: 'lb' }, { value: 'kg', label: 'kg' }] },
  { key: 'distanceUnit', label: 'Distance', icon: <RouteIcon />, color: '#22b3a6', options: [{ value: 'mi', label: 'mi' }, { value: 'km', label: 'km' }] },
  { key: 'weekStart', label: 'Week starts on', icon: <WeekIcon />, color: '#e5484d', options: [{ value: 'sun', label: 'Sun' }, { value: 'mon', label: 'Mon' }] },
  { key: 'timeFormat', label: 'Time format', icon: <ClockIcon />, color: '#6b7280', options: [{ value: '12h', label: '12h' }, { value: '24h', label: '24h' }] },
] satisfies Choice<keyof Settings>[]

/** Units for amounts, the first day of the week, and the clock. */
export function UnitsPage() {
  const { settings, update } = useSettings()

  return (
    <main>
      <TopBar title="Units" backTo="/settings" />
      <section className={group}>
        {CHOICES.map((choice) => (
          <ListRow
            key={choice.key}
            icon={choice.icon}
            iconColor={choice.color}
            label={choice.label}
            control={
              <SegmentedControl
                look="inline"
                label={choice.label}
                options={choice.options as { value: string; label: string }[]}
                selected={settings[choice.key]}
                onSelect={(value) => update({ [choice.key]: value })}
              />
            }
          />
        ))}
      </section>
      <p className={footnote}>Changing units converts your past logs too.</p>
    </main>
  )
}
