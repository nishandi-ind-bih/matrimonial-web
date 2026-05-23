import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useQuery } from '@tanstack/react-query'
import { getMyProfile } from '@/api/profile'

export function RequireAuth() {
  const { accessToken } = useAuthStore()
  if (!accessToken) return <Navigate to="/login" replace />
  return <Outlet />
}

export function RequireCompleteProfile() {
  const { accessToken } = useAuthStore()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: getMyProfile,
    enabled: !!accessToken,
    retry: false,
  })

  if (!accessToken) return <Navigate to="/login" replace />
  if (isLoading) return null

  if (!profile?.profileComplete) {
    return <Navigate to="/onboarding/step/1" replace />
  }

  return <Outlet />
}
