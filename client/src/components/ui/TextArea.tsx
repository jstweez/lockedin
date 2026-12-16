import type { ReactNode } from 'react'
import { css, cva } from 'styled-system/css'

const box = cva({
  base: {
    borderRadius: '16px',
    background: 'rgb(255 255 255 / .05)',
    boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .08)',
    paddingTop: '12px',
    paddingInline: '14px',
    transition: 'box-shadow .2s',
    _focusWithin: { boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .2)' },
  },
  // Less room underneath when the buttons row is there.
  variants: { withFooter: { true: { paddingBottom: '10px' }, false: { paddingBottom: '12px' } } },
})

const field = css({
  display: 'block',
  width: '100%',
  minHeight: '46px',
  resize: 'none',
  background: 'transparent',
  color: 'text',
  fontSize: '15px',
  lineHeight: 1.45,
  outline: 'none',
  _placeholder: { color: 'faint' },
})

const footer = css({ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' })
const counter = css({ marginLeft: 'auto', color: 'faint', fontSize: '11px', lineHeight: 1.2, whiteSpace: 'nowrap' })

type TextAreaProps = {
  /** Read out by screen readers, such as "Note". */
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  maxLength?: number
  /** Shows a "0 / 280" counter under the text, out of maxLength. */
  showCount?: boolean
  /** Small buttons on the left of the counter, such as Photo and Tag. */
  tools?: ReactNode
}

/** A box for a few lines of text, such as a note on an entry. */
export function TextArea({ label, value, onChange, placeholder, rows = 2, maxLength, showCount, tools }: TextAreaProps) {
  const counted = showCount && maxLength !== undefined
  const withFooter = counted || tools !== undefined

  return (
    <div className={box({ withFooter })}>
      <textarea
        aria-label={label}
        className={field}
        rows={rows}
        placeholder={placeholder}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {withFooter && (
        <div className={footer}>
          {tools}
          {counted && (
            <span className={counter}>
              {value.length} / {maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
