import { Link } from 'react-router-dom'
import { User, MessageCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatRelativeTime } from '@/lib/utils'
import type { ConnectionResponse } from '@/types'

interface ConnectionCardProps {
  connection: ConnectionResponse
}

export function ConnectionCard({ connection }: ConnectionCardProps) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to={`/app/profile/${connection.otherUserId}`}
          className="flex-shrink-0"
        >
          {connection.photoUrl ? (
            <img
              src={connection.photoUrl}
              alt={connection.displayName ?? 'Profile'}
              className="w-12 h-12 rounded-full object-cover border hover:opacity-80 transition-opacity"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center hover:opacity-80 transition-opacity">
              <User size={20} className="text-muted-foreground" />
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          <Link
            to={`/app/profile/${connection.otherUserId}`}
            className="font-semibold text-sm hover:text-primary transition-colors block truncate"
          >
            {connection.displayName ?? 'Unknown'}
          </Link>
          <span className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
            <Clock size={11} />
            Connected {formatRelativeTime(connection.createdAt)}
          </span>
        </div>

        <Button
          size="sm"
          variant="outline"
          asChild
          className="flex-shrink-0"
        >
          <Link to={`/app/chat`}>
            <MessageCircle size={13} className="mr-1.5" />
            Chat
          </Link>
        </Button>
      </div>

      {/* Contact details — shown when photoUrl is present (proxy for piiData on ConnectionResponse) */}
      {connection.photoUrl && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
          <User size={12} className="flex-shrink-0" />
          Contact details available — view their profile.
        </div>
      )}
    </div>
  )
}
