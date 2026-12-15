import type { ReactNode } from 'react'
import { css } from 'styled-system/css'
import { PlusIcon } from './icons'

type EmptyStateProps = {
  title: string
  text: string
  /** Icon in the gray tile. A plus by default. */
  icon?: ReactNode
  className?: string
}

const wrap = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '10px',
  textAlign: 'center',
})

const tile = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '64px',
  height: '64px',
  borderRadius: '20px',
  background: 'rgb(255 255 255 / .06)',
  color: 'muted',
})

const titleStyle = css({ fontSize: '17px', fontWeight: 600, lineHeight: 1.2 })
const textStyle = css({ color: 'subtle', fontSize: '14px', lineHeight: 1.2 })

/** Shown in place of a list that has nothing in it yet. */
export function EmptyState({ title, text, icon, className }: EmptyStateProps) {
  return (
    <div className={`${wrap} ${className ?? ''}`}>
      <span className={tile}>{icon ?? <PlusIcon size={26} strokeWidth={2} />}</span>
      <p className={titleStyle}>{title}</p>
      <p className={textStyle}>{text}</p>
    </div>
  )
}
