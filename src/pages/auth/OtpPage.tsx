import { Navigate } from 'react-router-dom'
import { OtpForm } from '@/components/auth/OtpForm'
import { useAuthStore } from '@/store/authStore'

export function OtpPage() {
  const { pendingUserId } = useAuthStore()

  if (!pendingUserId) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-pink-100 dark:from-zinc-900 dark:to-zinc-800 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Saathi</h1>
          <p className="text-muted-foreground mt-2">Verify your mobile number</p>
        </div>
        <div className="bg-card rounded-xl shadow-sm border p-6">
          <OtpForm />
        </div>
      </div>
    </div>
  )
}
