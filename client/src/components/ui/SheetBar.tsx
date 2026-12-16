import { css } from 'styled-system/css'
import { IconButton } from './IconButton'
import { CloseIcon, TrashIcon } from './icons'
import { useSheet } from './sheetContext'

const bar = css({
  display: 'grid',
  // The title stays centered however wide the buttons on each side are.
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
  gap: '8px',
  paddingTop: '12px',
  paddingInline: '20px',
})

const side = css({ display: 'flex', gap: '8px' })
const end = css({ justifyContent: 'flex-end' })
const title = css({ fontSize: '17px', fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' })
const danger = css({ color: 'danger' })

const action = css({
  display: 'flex',
  alignItems: 'center',
  height: '34px',
  paddingInline: '16px',
  borderRadius: '17px',
  background: 'white',
  color: '#15161a',
  fontSize: '15px',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  WebkitTapHighlightColor: 'transparent',
  transition: 'transform .2s token(easings.smooth), background .2s, color .2s, opacity .2s, filter .2s',
  _hover: { filter: 'brightness(.92)' },
  _active: { transform: 'scale(.95)' },
  _disabled: { opacity: 0.4, cursor: 'default' },
})

type SheetBarProps = {
  title: string
  /** The white button on the right, such as Log, Save or Done. */
  actionLabel: string
  onAction: () => void
  actionDisabled?: boolean
  /** Adds a red trash button next to Cancel. */
  onDelete?: () => void
}

/** The top of a sheet: Cancel on the left, the title, and the main button on the right. */
export function SheetBar({ title: text, actionLabel, onAction, actionDisabled, onDelete }: SheetBarProps) {
  const { close } = useSheet()

  return (
    <div className={bar}>
      <div className={side}>
        <IconButton label="Cancel" size="sm" onClick={() => close()}>
          <CloseIcon />
        </IconButton>
        {onDelete && (
          <IconButton label="Delete" size="sm" className={danger} onClick={onDelete}>
            <TrashIcon />
          </IconButton>
        )}
      </div>
      <h1 className={title}>{text}</h1>
      <div className={`${side} ${end}`}>
        <button type="button" className={action} onClick={onAction} disabled={actionDisabled}>
          {actionLabel}
        </button>
      </div>
    </div>
  )
}
