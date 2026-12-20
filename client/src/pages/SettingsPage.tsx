import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { css } from 'styled-system/css'
import { TopBar } from '../components/layout/TopBar'
import { Avatar } from '../components/ui/Avatar'
import { ConfirmSheet } from '../components/ui/ConfirmSheet'
import { MailIcon, RulerIcon, SignOutIcon, TargetIcon, WidgetsIcon } from '../components/ui/icons'
import { ListRow } from '../components/ui/ListRow'
import { SectionHeader } from '../components/ui/SectionHeader'
import { authClient, PROVIDER_NAMES } from '../lib/auth'
import { useSettings } from '../lib/settings'
import { useUser } from '../lib/user'
import { useUserHabits } from '../lib/userHabits'

const profile = css({ marginTop: '8px', marginInline: '22px', display: 'flex', alignItems: 'center', gap: '14px' })
const profileText = css({ flex: 1, minWidth: 0 })
const profileName = css({ display: 'block', fontFamily: 'serif', fontSize: '24px', fontWeight: 500, lineHeight: 1.3, truncate: true })
const handle = css({ display: 'block', color: 'muted', fontSize: '13px', lineHeight: 1.3, whiteSpace: 'nowrap' })

const groupLabel = css({ marginTop: '30px', marginBottom: '4px', marginInline: '22px' })
const group = css({ marginInline: '22px' })
const gap = css({ height: '18px' })

/** Settings. For now: who you are, how you signed in, what you track, units, and signing out. The rest comes in later sprints. */
export function SettingsPage() {
  const user = useUser()
  const navigate = useNavigate()
  const { tracked } = useUserHabits()
  const { settings } = useSettings()
  const [signInWith, setSignInWith] = useState<string>()
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    void authClient.listAccounts().then(({ data }) => {
      const names = (data ?? []).map((account) => PROVIDER_NAMES[account.providerId as 'google'] ?? account.providerId)
      setSignInWith(names.join(' and '))
    })
  }, [])

  // Once the session is gone, RouteGuards goes to the landing page.
  async function signOut() {
    await authClient.signOut()
    setConfirming(false) // Still here only if it didn't work, so close the sheet to try again.
  }

  return (
    <main>
      <TopBar title="Settings" />

      <div className={profile}>
        <Avatar name={user.name} image={user.image} size={60} />
        <span className={profileText}>
          <span className={profileName}>{user.name}</span>
          <span className={handle}>@{user.username}</span>
        </span>
      </div>

      <SectionHeader variant="eyebrow" className={groupLabel}>
        Account
      </SectionHeader>
      <section className={group}>
        <ListRow icon={<MailIcon />} iconColor="#3d7bf0" label="Signed in with" value={signInWith} />
      </section>

      <SectionHeader variant="eyebrow" className={groupLabel}>
        Tracking
      </SectionHeader>
      <section className={group}>
        <ListRow
          icon={<WidgetsIcon />}
          iconColor="#f0663a"
          label="Widgets you track"
          value={`${tracked.length} on`}
          onClick={() => navigate('/settings/widgets')}
        />
        <ListRow
          icon={<TargetIcon />}
          iconColor="#e5484d"
          label="Weekly targets"
          value={`${tracked.length} set`}
          onClick={() => navigate('/settings/targets')}
        />
        <ListRow
          icon={<RulerIcon />}
          iconColor="#0ea5c6"
          label="Units"
          value={`${settings.weightUnit} · ${settings.distanceUnit}`}
          onClick={() => navigate('/settings/units')}
        />
      </section>

      <div className={gap} />
      <section className={group}>
        <ListRow icon={<SignOutIcon />} iconColor="#3a3c42" label="Sign out" tone="danger" onClick={() => setConfirming(true)} />
      </section>

      {confirming && (
        <ConfirmSheet
          title="Sign out of LockedIn?"
          message="Your streaks are saved. Reminders stop on this device."
          confirmLabel="Sign out"
          onConfirm={signOut}
          onCancel={() => setConfirming(false)}
        />
      )}
    </main>
  )
}
