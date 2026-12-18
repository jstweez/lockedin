import { Route, Routes } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { SignedInOnly, SignedOutOnly } from './components/layout/RouteGuards'
import { LandingPage } from './pages/LandingPage'
import { ProfilePage } from './pages/ProfilePage'
import { ProgressPage } from './pages/ProgressPage'
import { SettingsPage } from './pages/SettingsPage'
import { SignInPage } from './pages/SignInPage'
import { TodayPage } from './pages/TodayPage'
import { UsernamePage } from './pages/UsernamePage'

export default function App() {
  return (
    <Routes>
      <Route element={<SignedOutOnly />}>
        <Route index element={<LandingPage />} />
        <Route path="/sign-in" element={<SignInPage key="sign-in" mode="sign-in" />} />
        <Route path="/sign-up" element={<SignInPage key="sign-up" mode="sign-up" />} />
      </Route>
      <Route element={<SignedInOnly needsUsername={false} />}>
        <Route path="/username" element={<UsernamePage />} />
      </Route>
      <Route element={<SignedInOnly />}>
        <Route element={<AppLayout />}>
          <Route path="/today" element={<TodayPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
