import { useAuthStore } from '@/store/authStore'
import { logout } from '@/api/auth'
import { useNavigate } from 'react-router-dom'

export function useAuth() {
  const store = useAuthStore()
  const navigate = useNavigate()

  const isAuthenticated = !!store.accessToken
  const isVerified = store.accountStatus === 'active'

  async function handleLogout() {
    try {
      await logout()
    } finally {
      store.clearAuth()
      navigate('/login')
    }
  }

  return {
    isAuthenticated,
    isVerified,
    userId: store.userId,
    accountStatus: store.accountStatus,
    handleLogout,
  }
}
