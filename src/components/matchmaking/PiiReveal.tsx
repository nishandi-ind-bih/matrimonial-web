import { Mail, Phone, Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { PiiData } from '@/types'

interface PiiRevealProps {
  piiData: PiiData | null
  status: string
  /** userId of the other party — link to their profile settings nudge */
  settingsPath?: string
}

export function PiiReveal({ piiData, status, settingsPath }: PiiRevealProps) {
  if (status !== 'accepted') return null

  if (!piiData) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
        <EyeOff size={13} className="mt-0.5 flex-shrink-0 text-amber-500" />
        <span>
          Contact details are hidden.{' '}
          {settingsPath ? (
            <Link to={settingsPath} className="underline underline-offset-2 hover:text-amber-900">
              Enable visibility in Settings
            </Link>
          ) : (
            'Enable "Share my contact details" in Settings to see them.'
          )}
        </span>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 space-y-2">
      <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <Eye size={12} /> Contact details
      </p>
      <div className="space-y-1.5">
        {piiData.email && (
          <a
            href={`mailto:${piiData.email}`}
            className="flex items-center gap-2 text-sm text-emerald-900 hover:underline underline-offset-2"
          >
            <Mail size={13} className="text-emerald-600 flex-shrink-0" />
            {piiData.email}
          </a>
        )}
        {piiData.mobile && (
          <a
            href={`tel:${piiData.mobile}`}
            className="flex items-center gap-2 text-sm text-emerald-900 hover:underline underline-offset-2"
          >
            <Phone size={13} className="text-emerald-600 flex-shrink-0" />
            {piiData.mobile}
          </a>
        )}
        {piiData.photoUrl && (
          <div className="pt-1">
            <img
              src={piiData.photoUrl}
              alt="Profile photo"
              className="w-16 h-16 rounded-full object-cover border border-emerald-200"
            />
          </div>
        )}
      </div>
    </div>
  )
}
