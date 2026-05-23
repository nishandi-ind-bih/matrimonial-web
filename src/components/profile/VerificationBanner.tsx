import { Clock } from 'lucide-react'

export function VerificationBanner() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <Clock size={16} className="mt-0.5 flex-shrink-0 text-amber-500" />
      <div>
        <p className="font-medium">Verification pending</p>
        <p className="mt-0.5 text-amber-700">
          Your profile is under review. You can browse and set up your profile, but you won't be able to send or receive match requests until an admin verifies your account.
        </p>
      </div>
    </div>
  )
}
