import { useId } from 'react'
import { css } from 'styled-system/css'

/** The app icon: a white lock with a blue flame, on blue. */
export function LogoMark({ size }: { size: number }) {
  // Each logo on the page needs its own gradient id, or they'd all share the first one.
  const gradient = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="LockedIn">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f93f2" />
          <stop offset="1" stopColor="#3a6fdc" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="11" fill={`url(#${gradient})`} />
      <path d="M18 22v-4a6 6 0 0 1 12 0v4" stroke="#ffffff" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <rect x="13" y="21" width="22" height="17" rx="4.5" fill="#ffffff" />
      <path
        d="M24 24.5c.5 2 2.8 2.9 2.8 5.8a2.8 2.8 0 0 1-5.6 0c0-1.6.8-2.4 1.4-3.2.2 1 .7 1.6 1.4 1.6-.5-1.6 0-3.2 0-4.2z"
        fill="#3a6fdc"
      />
    </svg>
  )
}

const wordmark = css({ display: 'flex', alignItems: 'center', gap: '10px' })
const glow = css({ display: 'flex', borderRadius: '10px', boxShadow: '0 6px 18px rgb(58 111 220 / .35)' })
const name = css({ fontWeight: 700, letterSpacing: '-.02em', whiteSpace: 'nowrap' })
const nameEnd = css({ color: '#8fb4ff' })

/** The icon and "LockedIn" side by side. md in the landing page header, lg on the sign-in screens. */
export function Wordmark({ size = 'lg' }: { size?: 'md' | 'lg' }) {
  const large = size === 'lg'
  return (
    <span className={wordmark}>
      <span className={glow}>
        <LogoMark size={large ? 36 : 32} />
      </span>
      <span className={name} style={{ fontSize: large ? 22 : 20 }}>
        Locked<span className={nameEnd}>In</span>
      </span>
    </span>
  )
}
