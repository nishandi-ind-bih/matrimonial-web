import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Check, X, Undo2, User, MapPin, Clock } from 'lucide-react'
import { acceptRequest, rejectRequest, withdrawRequest } from '@/api/matchmaking'
import { PiiReveal } from './PiiReveal'
import { StatusChip } from './StatusChip'
import { Button } from '@/components/ui/button'
import { ConditionBadge } from '@/components/profile/ConditionBadge'
import { formatRelativeTime, capitalise } from '@/lib/utils'
import type { MatchmakingRequestResponse } from '@/types'

interface RequestCardProps {
  request: MatchmakingRequestResponse
  /** 'inbox' = receiver view, 'sent' = sender view */
  perspective: 'inbox' | 'sent'
}

function snap(data: Record<string, unknown>, key: string): string {
  const v = data[key]
  return v != null ? String(v) : ''
}

export function RequestCard({ request, perspective }: RequestCardProps) {
  const queryClient = useQueryClient()

  const otherUserId =
    perspective === 'inbox' ? request.senderId : request.receiverId

  const displayName = snap(request.snapshotData, 'displayName') || 'Unknown'
  const age         = snap(request.snapshotData, 'age')
  const gender      = snap(request.snapshotData, 'gender')
  const city        = snap(request.snapshotData, 'city')
  const state       = snap(request.snapshotData, 'state')
  const bio         = snap(request.snapshotData, 'bio')
  const conditions  = (request.snapshotData.conditions as string[] | undefined) ?? []

  const isPending = request.status === 'pending'
  const isAccepted = request.status === 'accepted'

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['matchmaking', 'inbox'] })
    queryClient.invalidateQueries({ queryKey: ['matchmaking', 'sent'] })
    queryClient.invalidateQueries({ queryKey: ['matchmaking', 'connections'] })
  }

  const acceptMutation = useMutation({
    mutationFn: () => acceptRequest(request.id),
    onSuccess: invalidate,
  })
  const rejectMutation = useMutation({
    mutationFn: () => rejectRequest(request.id),
    onSuccess: invalidate,
  })
  const withdrawMutation = useMutation({
    mutationFn: () => withdrawRequest(request.id),
    onSuccess: invalidate,
  })

  const isBusy =
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    withdrawMutation.isPending

  const mutationError =
    (acceptMutation.error as { response?: { data?: { detail?: string } } } | null)?.response?.data?.detail ||
    (rejectMutation.error as { response?: { data?: { detail?: string } } } | null)?.response?.data?.detail ||
    (withdrawMutation.error as { response?: { data?: { detail?: string } } } | null)?.response?.data?.detail

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={`/app/profile/${otherUserId}`}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:opacity-80 transition-opacity flex-shrink-0"
          >
            <User size={18} className="text-muted-foreground" />
          </Link>
          <div>
            <Link
              to={`/app/profile/${otherUserId}`}
              className="font-semibold text-sm hover:text-primary transition-colors"
            >
              {displayName}
            </Link>
            <p className="text-xs text-muted-foreground">
              {[age && `${age} yrs`, gender && capitalise(gender)].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
        <StatusChip status={request.status} />
      </div>

      {/* Location + conditions */}
      {(city || state) && (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin size={11} />
          {[city, state].filter(Boolean).join(', ')}
        </p>
      )}

      {conditions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {conditions.map((c) => (
            <ConditionBadge key={c} conditionType={c} size="sm" />
          ))}
        </div>
      )}

      {bio && (
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{bio}</p>
      )}

      {/* PII reveal — only on accepted, only for receiver (inbox) */}
      {isAccepted && perspective === 'inbox' && (
        <PiiReveal
          piiData={request.piiData}
          status={request.status}
          settingsPath="/app/settings/privacy"
        />
      )}

      {/* PII reveal for sender side (accepted) — sender sees own piiData if receiver shared */}
      {isAccepted && perspective === 'sent' && request.piiData && (
        <PiiReveal
          piiData={request.piiData}
          status={request.status}
        />
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex gap-2 pt-1">
          {perspective === 'inbox' && (
            <>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => acceptMutation.mutate()}
                disabled={isBusy}
              >
                <Check size={13} className="mr-1" />
                {acceptMutation.isPending ? 'Accepting…' : 'Accept'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => rejectMutation.mutate()}
                disabled={isBusy}
              >
                <X size={13} className="mr-1" />
                {rejectMutation.isPending ? 'Rejecting…' : 'Reject'}
              </Button>
            </>
          )}

          {perspective === 'sent' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => withdrawMutation.mutate()}
              disabled={isBusy}
            >
              <Undo2 size={13} className="mr-1" />
              {withdrawMutation.isPending ? 'Withdrawing…' : 'Withdraw'}
            </Button>
          )}
        </div>
      )}

      {mutationError && (
        <p className="text-xs text-destructive">{mutationError}</p>
      )}

      {/* Footer — expiry / timestamp */}
      <div className="flex items-center justify-between pt-1">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock size={11} />
          {formatRelativeTime(request.createdAt)}
        </span>
        {isPending && request.expiresAt && (
          <span className="text-xs text-muted-foreground">
            Expires {formatRelativeTime(request.expiresAt)}
          </span>
        )}
      </div>
    </div>
  )
}
