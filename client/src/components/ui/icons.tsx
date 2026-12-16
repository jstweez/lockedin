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
