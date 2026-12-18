import { Navigate, Outlet } from 'react-router'
import { useSession } from '../../lib/auth'
import { UserContext } from '../../lib/user'

// While the session is still being checked these show nothing, rather than flashing the wrong page.

/** Who's signed in. Anything that isn't a real session, such as the API being unreachable, counts as signed out. */
function useSignedIn() {
  const { data, isPending } = useSession()
  return { user: data?.user, isPending }
}

/** Pages for someone signed out: landing, sign in, sign up. Signed in, you go to Today. */
export function SignedOutOnly() {
  const { user, isPending } = useSignedIn()
  if (isPending) return null
  if (user) return <Navigate to="/today" replace />
  return <Outlet />
}

/**
 * Pages that need you signed in. Signed out, you go to the landing page.
 * Signed in without a username yet, you pick one first.
 */
export function SignedInOnly({ needsUsername = true }: { needsUsername?: boolean }) {
  const { user, isPending } = useSignedIn()
  if (isPending) return null
  if (!user) return <Navigate to="/" replace />
  if (needsUsername && !user.username) return <Navigate to="/username" replace />
  if (!needsUsername && user.username) return <Navigate to="/today" replace />
  return (
    <UserContext value={user}>
      <Outlet />
    </UserContext>
  )
}
