import { css } from 'styled-system/css'

// Pieces shared by the Log, Edit entry and When sheets.

/** A line between two groups in a sheet. */
export const divider = css({ borderTop: '1px solid rgb(255 255 255 / .07)' })

/** The habit's icon and name at the top of the Log and Edit entry sheets. */
export const habitHead = css({ display: 'flex', alignItems: 'center', gap: '14px', paddingInline: '24px' })
export const habitName = css({ fontFamily: 'serif', fontSize: '26px', fontWeight: 500, lineHeight: 1.1, whiteSpace: 'nowrap' })
export const habitInfo = css({ marginTop: '4px', color: 'subtle', fontSize: '13px', lineHeight: 1.2, whiteSpace: 'nowrap' })

/** Bounces the icon in when it changes. */
export const popIn = css({ display: 'flex', animation: 'pop .35s cubic-bezier(.2, .8, .2, 1.2) both' })
