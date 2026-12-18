import { useRef } from 'react'
import { css, cva } from 'styled-system/css'
import { PROVIDER_NAMES, type Provider } from '../../lib/auth'
import { Button } from '../ui/Button'
import { GitHubIcon, GoogleIcon } from '../ui/icons'
import { LogoMark } from '../ui/Logo'
import { Sheet } from '../ui/Sheet'
import type { SheetControls } from '../ui/sheetContext'

const body = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '18px',
  paddingTop: '22px',
  paddingInline: '24px',
  textAlign: 'center',
})

const handshake = css({ display: 'flex', alignItems: 'center', gap: '18px' })

const tile = cva({
  base: {
    position: 'relative',
    width: '68px',
    height: '68px',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 10px 26px rgb(0 0 0 / .4)',
  },
  variants: { provider: { google: { background: 'white' }, github: { background: '#0d1117' } } },
})

const logo = css({ display: 'flex', borderRadius: '20px', boxShadow: '0 10px 26px rgb(58 111 220 / .35)' })

const dots = css({ display: 'flex', gap: '6px' })
const dot = css({
  width: '7px',
  height: '7px',
  borderRadius: '4px',
  background: 'white',
  animation: 'pulse 1.2s ease-in-out infinite',
})

// The red "!" on the provider's icon when it didn't work.
const alert = css({
  position: 'absolute',
  right: '-8px',
  bottom: '-8px',
  width: '28px',
  height: '28px',
  borderRadius: '14px',
  background: '#e5484d',
  color: 'white',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 0 0 4px #26272b',
  fontSize: '16px',
  fontWeight: 800,
  animation: 'pop .4s token(easings.smooth) .15s backwards',
})

const title = css({ fontFamily: 'serif', fontSize: '26px', fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap' })
const text = css({ marginTop: '6px', color: 'subtle', fontSize: '15px', lineHeight: 1.45 })
const choices = css({ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' })

type ConnectingSheetProps = {
  provider: Provider
  /** The sign in didn't finish, such as the Google page being closed. */
  failed: boolean
  onRetry: () => void
  /** Tries the other provider instead. */
  onSwitch: (provider: Provider) => void
  /** Runs once the sheet has slid away. */
  onClose: () => void
}

/** Shown while the browser goes to Google or GitHub to sign in, and if that didn't work. */
export function ConnectingSheet({ provider, failed, onRetry, onSwitch, onClose }: ConnectingSheetProps) {
  const sheetRef = useRef<SheetControls>(null)
  const name = PROVIDER_NAMES[provider]
  const other: Provider = provider === 'google' ? 'github' : 'google'
  const icon = provider === 'google' ? <GoogleIcon size={34} /> : <GitHubIcon size={34} />

  return (
    <Sheet
      ref={sheetRef}
      label={failed ? `Couldn't connect to ${name}` : `Connecting to ${name}`}
      bottomSpace={40}
      onClose={onClose}
    >
      <div className={body}>
        {failed ? (
          <span className={tile({ provider })}>
            {icon}
            <span className={alert} aria-hidden>
              !
            </span>
          </span>
        ) : (
          <span className={handshake}>
            <span className={tile({ provider })}>{icon}</span>
            <span className={dots} aria-hidden>
              {[0, 0.18, 0.36].map((delay) => (
                <span key={delay} className={dot} style={{ animationDelay: `${delay}s` }} />
              ))}
            </span>
            <span className={logo}>
              <LogoMark size={68} />
            </span>
          </span>
        )}

        <div>
          <h2 className={title}>{failed ? `Couldn't connect to ${name}` : `Connecting to ${name}`}</h2>
          <p className={text}>
            {failed ? (
              <>
                You closed the {name} page before finishing,
                <br />
                or the connection timed out.
              </>
            ) : (
              <>
                Finish signing in on the {name} page.
                <br />
                We only get your name, email and photo.
              </>
            )}
          </p>
        </div>

        {failed ? (
          <div className={choices}>
            <Button onClick={onRetry}>Try again</Button>
            <Button variant="secondary" onClick={() => onSwitch(other)}>
              Use {PROVIDER_NAMES[other]} instead
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => sheetRef.current?.close()}>
            Cancel
          </Button>
        )}
      </div>
    </Sheet>
  )
}
