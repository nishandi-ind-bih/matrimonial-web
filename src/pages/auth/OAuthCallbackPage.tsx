import { useEffect, useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { handleOAuthCallback } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'

export function OAuthCallbackPage() {
  const { provider } = useParams<{ provider: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setPendingOAuth } = useAuthStore()
  const called = useRef(false)

  useEffect(() => {
    if (called.current) return
    called.current = true

    const code = searchParams.get('code') ?? ''
    const state = searchParams.get('state') ?? ''

    handleOAuthCallback(provider!, code, state)
      .then((data) => {
        setPendingOAuth(data.userId, data.mobileRegistered, data.accountStatus)
        if (!data.mobileRegistered) {
          navigate('/verify')
        } else {
          // Mobile already registered — proceed to OTP for this session
          navigate('/verify')
        }
      })
      .catch(() => navigate('/login?error=oauth_failed'))
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground animate-pulse">Signing you in…</p>
    </div>
  )
}
