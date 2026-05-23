import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '@/pages/auth/LoginPage'
import { OtpPage } from '@/pages/auth/OtpPage'
import { OAuthCallbackPage } from '@/pages/auth/OAuthCallbackPage'
import { OnboardingLayout } from '@/pages/onboarding/OnboardingLayout'
import { Step1BasicInfo } from '@/pages/onboarding/Step1BasicInfo'
import { Step2Conditions } from '@/pages/onboarding/Step2Conditions'
import { Step3Location } from '@/pages/onboarding/Step3Location'
import { Step4Photo } from '@/pages/onboarding/Step4Photo'
import { AppShell } from '@/components/layout/AppShell'
import { DiscoverPage } from '@/pages/discover/DiscoverPage'
import { InboxPage } from '@/pages/matchmaking/InboxPage'
import { ConnectionsPage } from '@/pages/matchmaking/ConnectionsPage'
import { ChatPage } from '@/pages/chat/ChatPage'
import { MyProfilePage } from '@/pages/profile/MyProfilePage'
import { PublicProfilePage } from '@/pages/profile/PublicProfilePage'
import { RequireAuth, RequireCompleteProfile } from './guards'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },

  // Auth
  { path: '/login', element: <LoginPage /> },
  { path: '/verify', element: <OtpPage /> },
  { path: '/auth/callback/:provider', element: <OAuthCallbackPage /> },

  // Onboarding — requires auth token but not complete profile
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/onboarding',
        element: <OnboardingLayout />,
        children: [
          { index: true, element: <Navigate to="step/1" replace /> },
          { path: 'step/1', element: <Step1BasicInfo /> },
          { path: 'step/2', element: <Step2Conditions /> },
          { path: 'step/3', element: <Step3Location /> },
          { path: 'step/4', element: <Step4Photo /> },
        ],
      },
    ],
  },

  // Main app — requires auth + complete profile
  {
    element: <RequireCompleteProfile />,
    children: [
      {
        path: '/app',
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="discover" replace /> },
          { path: 'discover', element: <DiscoverPage /> },
          { path: 'inbox', element: <InboxPage /> },
          { path: 'connections', element: <ConnectionsPage /> },
          { path: 'chat', element: <ChatPage /> },
          { path: 'profile/me', element: <MyProfilePage /> },
          { path: 'profile/:id', element: <PublicProfilePage /> },
        ],
      },
    ],
  },
])
