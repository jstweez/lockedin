import type { ReactNode } from 'react'

type IconProps = { size?: number }

/** Shared outline style, so every icon has the same line weight and rounding. */
function Icon({ size = 22, strokeWidth = 1.8, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 7h16M4 12h10M4 17h16" />
    </Icon>
  )
}

export function BellIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </Icon>
  )
}

export function LockIcon() {
  return (
    <Icon size={24} strokeWidth={1.9}>
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  )
}

export function InfoIcon({ size = 20 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={1.9}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="7.8" r=".6" fill="currentColor" />
    </Icon>
  )
}

export function PlusIcon({ size = 20, strokeWidth = 2.2 }: IconProps & { strokeWidth?: number }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function HomeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
    </Icon>
  )
}

export function GridIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="2" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" />
    </Icon>
  )
}

export function PersonIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5" />
    </Icon>
  )
}

/** Filled flame, shown next to a streak. */
export function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  )
}

export function FlameIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6 .3 2 1.2 3 2.5 3-1-3 0-6 0-8z" />
    </svg>
  )
}

export function CloseIcon({ size = 16 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.4}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  )
}

export function TrashIcon({ size = 17 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" />
    </Icon>
  )
}

export function CalendarIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size}>
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </Icon>
  )
}

export function ChevronRightIcon({ size = 16 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M9 6l6 6-6 6" />
    </Icon>
  )
}

export function CheckIcon({ size = 14, strokeWidth = 2.6 }: IconProps & { strokeWidth?: number }) {
  return (
    <Icon size={size} strokeWidth={strokeWidth}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
  )
}

export function CameraIcon({ size = 16 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={1.9}>
      <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </Icon>
  )
}

export function ChevronLeftIcon({ size = 16 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M15 6l-6 6 6 6" />
    </Icon>
  )
}

export function MailIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
      <path d="M4 7l8 6 8-6" />
    </Icon>
  )
}

export function SignOutIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M10 16l-4-4 4-4M6 12h10" />
    </Icon>
  )
}

/** Google's "G", in its own colors. */
export function GoogleIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.2-4.8 3.2-8z"
      />
      <path
        fill="#34A853"
        d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"
      />
      <path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9z" />
      <path
        fill="#EA4335"
        d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"
      />
    </svg>
  )
}

/** GitHub's octocat mark. */
export function GitHubIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#ececef" aria-hidden>
      <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
    </svg>
  )
}

export function SearchIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </Icon>
  )
}

export function PencilIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size}>
      <path d="M5 19h4L19 9l-4-4L5 15z" />
      <path d="M13 7l4 4" />
    </Icon>
  )
}

/** Widgets you track, in Settings. */
export function WidgetsIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="2" />
      <path d="M16.75 13.5v6.5M13.5 16.75H20" />
    </Icon>
  )
}

/** Weekly targets, in Settings. */
export function TargetIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r=".8" fill="currentColor" />
    </Icon>
  )
}

/** Units, in Settings: a ruler. */
export function RulerIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <path d="M20.5 15.5a2 2 0 0 1 0 2.8l-2.2 2.2a2 2 0 0 1-2.8 0L3.5 8.5a2 2 0 0 1 0-2.8l2.2-2.2a2 2 0 0 1 2.8 0z" />
      <path d="M14 12l1.6-1.6M11 9l1.6-1.6M8 6l1.6-1.6M17 15l1.6-1.6" />
    </Icon>
  )
}

/** Body weight, on the Units screen: a scale. */
export function ScaleIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M8.5 9.5a5 5 0 0 1 7 0" />
      <path d="M12 9.5l1.4 2.4" />
    </Icon>
  )
}

/** Distance, on the Units screen: a route between two points. */
export function RouteIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <path d="M8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16" />
    </Icon>
  )
}

/** Week starts on, on the Units screen. */
export function WeekIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8.5 3v4M15.5 3v4" />
    </Icon>
  )
}

/** Time format, on the Units screen. */
export function ClockIcon({ size = 18 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={2.1}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Icon>
  )
}
