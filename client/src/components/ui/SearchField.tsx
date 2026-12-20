import { css } from 'styled-system/css'
import { SearchIcon } from './icons'

const field = css({
  height: '44px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  paddingInline: '14px',
  borderRadius: '22px',
  color: 'muted',
  background: 'rgb(255 255 255 / .06)',
  boxShadow: 'inset 0 1px 0 rgb(255 255 255 / .08)',
  cursor: 'text',
  transition: 'box-shadow .25s, background .2s',
  _focusWithin: { boxShadow: 'inset 0 0 0 1.5px #5b8def', background: 'rgb(255 255 255 / .07)' },
})

const input = css({
  flex: 1,
  minWidth: 0,
  height: '100%',
  background: 'transparent',
  color: 'text',
  fontSize: '15px',
  outline: 'none',
  caretColor: '#5b8def',
  _placeholder: { color: 'muted' },
  // The browser's own clear button doesn't match the app.
  '&::-webkit-search-cancel-button': { display: 'none' },
})

type SearchFieldProps = {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}

/** A rounded search box with a magnifying glass, such as Search widgets. */
export function SearchField({ value, onChange, placeholder, className }: SearchFieldProps) {
  return (
    <label className={`${field} ${className ?? ''}`}>
      <SearchIcon />
      <input
        type="search"
        className={input}
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
