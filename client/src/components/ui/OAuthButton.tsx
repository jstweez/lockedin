import type { ReactNode } from 'react'
import type { Provider } from '../../lib/auth'
import { Button } from './Button'
import { GitHubIcon, GoogleIcon } from './icons'

type OAuthButtonProps = {
  provider: Provider
  /** Such as "Continue with Google". */
  children: ReactNode
  onClick: () => void
}

/** Signs in with Google or GitHub: a Button in that site's colors, with its logo. */
export function OAuthButton({ provider, children, onClick }: OAuthButtonProps) {
  return (
    <Button variant={provider} onClick={onClick}>
      {provider === 'google' ? <GoogleIcon /> : <GitHubIcon />}
      {children}
    </Button>
  )
}
