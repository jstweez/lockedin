import { css } from 'styled-system/css'

const avatar = css({
  flexShrink: 0,
  borderRadius: '50%',
  background: '#34363c',
  color: 'soft',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  objectFit: 'cover',
})

function initials(name: string): string {
  const words = name.trim().split(/\s+/)
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? (words.at(-1)?.[0] ?? '') : '')).toUpperCase()
}

type AvatarProps = {
  name: string
  /** Their photo, if they have one. Without it, their initials show. */
  image?: string | null
  size: number
}

/** Someone's round profile photo. */
export function Avatar({ name, image, size }: AvatarProps) {
  if (image) {
    return (
      <img className={avatar} style={{ width: size, height: size }} src={image} alt="" referrerPolicy="no-referrer" />
    )
  }
  return (
    <span className={avatar} style={{ width: size, height: size, fontSize: size / 3 }} aria-hidden>
      {initials(name)}
    </span>
  )
}
