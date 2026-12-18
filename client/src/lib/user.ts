import { createContext, useContext } from 'react'
import type { User } from './auth'

export const UserContext = createContext<User | null>(null)

/** The signed-in person. Only works on pages behind sign in. */
export function useUser(): User {
  const user = useContext(UserContext)
  if (!user) throw new Error('useUser only works on pages that need you signed in')
  return user
}
