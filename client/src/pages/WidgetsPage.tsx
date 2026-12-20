import { useState } from 'react'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { SearchField } from '../components/ui/SearchField'
import { SectionHeader } from '../components/ui/SectionHeader'
import { WidgetTile } from '../components/ui/WidgetTile'
import { HABIT_GROUPS, shownHabit } from '../lib/habits'
import { useUserHabits } from '../lib/userHabits'

const hint = css({ marginTop: '-4px', marginInline: '22px', marginBottom: '16px', color: 'subtle', fontSize: '14px', whiteSpace: 'nowrap' })
const search = css({ marginInline: '16px', marginBottom: '6px' })
const groupLabel = css({ marginTop: '16px', marginInline: '22px', marginBottom: '8px' })
const grid = css({
  marginTop: '6px',
  marginInline: '18px',
  marginBottom: '8px',
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: '20px 6px',
  alignItems: 'start',
})
const nothing = css({ marginTop: '40px', textAlign: 'center', color: 'muted', fontSize: '15px' })

/** Every habit the app can track, by group. Tap an icon to add or remove it, tap a name for its settings. */
export function WidgetsPage() {
  const { tracked, save } = useUserHabits()
  const [query, setQuery] = useState('')

  const words = query.trim().toLowerCase()
  const groups = HABIT_GROUPS.map((group) => ({
    ...group,
    habits: group.habits.filter((id) => {
      const habit = shownHabit(id)
      return !words || `${habit.name} ${habit.shortName ?? ''}`.toLowerCase().includes(words)
    }),
  })).filter((group) => group.habits.length > 0)

  return (
    <main>
      <TopBar title="Widgets" backTo="/settings" />
      <p className={hint}>Tap an icon to add it. Tap a name for its settings.</p>
      <SearchField className={search} value={query} onChange={setQuery} placeholder="Search widgets" />

      {groups.map((group) => (
        <div key={group.name}>
          <SectionHeader variant="eyebrow" className={groupLabel}>
            {group.name}
          </SectionHeader>
          <section className={grid}>
            {group.habits.map((id) => {
              const on = tracked.includes(id)
              return (
                <WidgetTile
                  key={id}
                  habit={id}
                  on={on}
                  onToggle={() => save(id, { active: !on })}
                  to={`/settings/widgets/${id}`}
                />
              )
            })}
          </section>
        </div>
      ))}
      {groups.length === 0 && <p className={nothing}>No widgets match “{query.trim()}”</p>}
    </main>
  )
}
