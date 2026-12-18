import type { ComponentProps, ReactNode } from 'react'
import { css, cva } from 'styled-system/css'
import { CheckIcon, CloseIcon } from './icons'

/** ok turns the field green with a check, bad turns it red with a cross. */
export type FieldStatus = 'idle' | 'ok' | 'bad'

const field = cva({
  base: {
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    paddingInline: '16px',
    borderRadius: '18px',
    background: 'rgb(255 255 255 / .05)',
    fontSize: '17px',
    cursor: 'text',
    transition: 'box-shadow .25s',
  },
  variants: {
    status: {
      idle: { boxShadow: 'inset 0 0 0 1.5px rgb(255 255 255 / .1)', _focusWithin: { boxShadow: 'inset 0 0 0 1.5px #5b8def' } },
      ok: { boxShadow: 'inset 0 0 0 1.5px rgb(79 214 156 / .55)' },
      bad: { boxShadow: 'inset 0 0 0 1.5px rgb(255 107 107 / .7)' },
    },
  },
})

const prefixStyle = css({ color: 'muted', whiteSpace: 'nowrap' })

const input = css({
  flex: 1,
  minWidth: 0,
  height: '100%',
  background: 'transparent',
  color: 'white',
  fontWeight: 600,
  outline: 'none',
  caretColor: '#5b8def',
})

const badge = cva({
  base: {
    flexShrink: 0,
    width: '24px',
    height: '24px',
    marginLeft: '8px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    animation: 'pop .3s token(easings.smooth)',
  },
  variants: { status: { ok: { background: '#22a06b' }, bad: { background: '#e5484d' } } },
})

const messageStyle = cva({
  base: { marginTop: '10px', marginInline: '4px', fontSize: '13px', fontWeight: 600, lineHeight: 1.2, minHeight: '1.2em' },
  variants: { status: { idle: { color: 'muted' }, ok: { color: '#4fd69c' }, bad: { color: 'danger' } } },
})

type TextFieldProps = Omit<ComponentProps<'input'>, 'prefix'> & {
  /** Fixed text before what's typed, such as "lockedin.app/". */
  prefix?: ReactNode
  status?: FieldStatus
  /** A line under the field, colored to match the status. */
  message?: string
}

/** A large text box with room for a fixed prefix, a check or cross, and a message under it. */
export function TextField({ prefix, status = 'idle', message, ...props }: TextFieldProps) {
  return (
    <div>
      <label className={field({ status })}>
        {prefix && <span className={prefixStyle}>{prefix}</span>}
        <input className={input} {...props} />
        {status !== 'idle' && (
          <span key={status} className={badge({ status })} aria-hidden>
            {status === 'ok' ? <CheckIcon size={13} strokeWidth={3} /> : <CloseIcon size={12} />}
          </span>
        )}
      </label>
      <p className={messageStyle({ status })} aria-live="polite">
        {message}
      </p>
    </div>
  )
}
