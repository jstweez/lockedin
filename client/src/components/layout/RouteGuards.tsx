import { Navigate, Outlet } from 'react-router'
import { useSession } from '../../lib/auth'
import { UserContext } from '../../lib/user'

// While the session is still being checked these show nothing, rather than flashing the wrong page.

/** Pages for someone signed out: landing, sign in, sign up. Signed in, you go to Today. */
export function SignedOutOnly() {
  const { data, isPending } = useSession()
  if (isPending) return null
  if (data) return <Navigate to="/today" replace />
  return <Outlet />
}

/**
 * Pages that need you signed in. Signed out, you go to the landing page.
 * Signed in without a username yet, you pick one first.
 */
export function SignedInOnly({ needsUsername = true }: { needsUsername?: boolean }) {
  const { data, isPending } = useSession()
  if (isPending) return null
  if (!data) return <Navigate to="/" replace />
  if (needsUsername && !data.user.username) return <Navigate to="/username" replace />
  if (!needsUsername && data.user.username) return <Navigate to="/today" replace />
  return (
    <UserContext value={data.user}>
      <Outlet />
    </UserContext>
  )
}
