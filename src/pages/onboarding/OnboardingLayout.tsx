import { Outlet, useLocation, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

const STEPS = [
  { path: '/onboarding/step/1', label: 'Basic Info' },
  { path: '/onboarding/step/2', label: 'Conditions' },
  { path: '/onboarding/step/3', label: 'Location' },
  { path: '/onboarding/step/4', label: 'Photo' },
]

export function OnboardingLayout() {
  const { accessToken } = useAuthStore()
  const { pathname } = useLocation()

  if (!accessToken) return <Navigate to="/login" replace />

  const currentStep = STEPS.findIndex((s) => pathname.startsWith(s.path)) + 1

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-100 dark:from-zinc-900 dark:to-zinc-800 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center py-6">
          <h1 className="text-2xl font-bold text-primary">Set up your profile</h1>
          <p className="text-sm text-muted-foreground mt-1">Step {currentStep} of {STEPS.length}</p>
        </div>

        {/* Progress bar */}
        <div className="flex gap-1 mb-8">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i < currentStep ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        {/* Step labels */}
        <div className="flex justify-between mb-6 px-0.5">
          {STEPS.map((step, i) => (
            <span
              key={i}
              className={`text-xs ${
                i + 1 === currentStep
                  ? 'text-primary font-medium'
                  : i + 1 < currentStep
                  ? 'text-muted-foreground'
                  : 'text-muted-foreground/50'
              }`}
            >
              {step.label}
            </span>
          ))}
        </div>

        <div className="bg-card rounded-xl shadow-sm border p-6">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
