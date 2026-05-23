import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowLeft, Heart, MapPin, ShieldCheck, User } from 'lucide-react'
import { getPublicProfile } from '@/api/profile'
import { sendRequest } from '@/api/matchmaking'
import { ConditionBadge } from '@/components/profile/ConditionBadge'
import { Button } from '@/components/ui/button'
import { capitalise } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'

export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { userId: myUserId } = useAuthStore()
  const [requestSent, setRequestSent] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', id],
    queryFn: () => getPublicProfile(id!),
    enabled: !!id,
  })

  const requestMutation = useMutation({
    mutationFn: () => sendRequest(id!),
    onSuccess: () => setRequestSent(true),
    onError: (e: { response?: { data?: { detail?: string } } }) => {
      setApiError(e.response?.data?.detail ?? 'Could not send request. Try again.')
    },
  })

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto p-4 md:p-6 space-y-4 animate-pulse">
        <div className="h-28 w-28 rounded-full bg-muted mx-auto" />
        <div className="h-6 w-48 bg-muted rounded mx-auto" />
        <div className="h-4 w-32 bg-muted rounded mx-auto" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center text-muted-foreground">
        Profile not found.
      </div>
    )
  }

  const isOwnProfile = profile.userId === myUserId

  return (
    <div className="max-w-xl mx-auto p-4 md:p-6 space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {/* Hero card */}
      <div className="rounded-xl border bg-card p-6 flex flex-col items-center gap-4 text-center">
        {/* Photo — only shown if privateDataVisible=true */}
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-muted flex-shrink-0">
          {profile.photoUrl ? (
            <img src={profile.photoUrl} alt={profile.displayName} className="w-full h-full object-cover" />
          ) : (
            <span className="w-full h-full bg-muted flex items-center justify-center">
              <User size={36} className="text-muted-foreground" />
            </span>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-xl font-semibold">{profile.displayName}</h1>
            {profile.verified && (
              <ShieldCheck size={16} className="text-emerald-600" aria-label="Verified" />
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {profile.age} · {capitalise(profile.gender)}
          </p>
          {(profile.city || profile.state) && (
            <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
              <MapPin size={13} />
              {[profile.city, profile.state].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        {profile.conditions.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {profile.conditions.map((c) => (
              <ConditionBadge
                key={c.id}
                conditionType={c.conditionType}
                verified={c.verified}
                size="sm"
              />
            ))}
          </div>
        )}

        {/* Action */}
        {!isOwnProfile && (
          <div className="pt-2 w-full">
            {requestSent ? (
              <p className="text-sm text-emerald-600 font-medium flex items-center justify-center gap-1.5">
                <Heart size={14} className="fill-current" /> Request sent!
              </p>
            ) : (
              <>
                <Button
                  className="w-full"
                  onClick={() => requestMutation.mutate()}
                  disabled={requestMutation.isPending || !profile.verified}
                >
                  <Heart size={15} className="mr-1.5" />
                  {requestMutation.isPending ? 'Sending…' : 'Send request'}
                </Button>
                {!profile.verified && (
                  <p className="text-xs text-muted-foreground mt-2">
                    This profile is pending verification.
                  </p>
                )}
                {apiError && <p className="text-sm text-destructive mt-2">{apiError}</p>}
              </>
            )}
          </div>
        )}
      </div>

      {/* About */}
      {profile.bio && (
        <div className="rounded-xl border bg-card p-6 space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">About</h3>
          <p className="text-sm leading-relaxed">{profile.bio}</p>
        </div>
      )}

      {/* Details */}
      {(profile.religion || profile.caste) && (
        <div className="rounded-xl border bg-card p-6 space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Details</h3>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {profile.religion && (
              <>
                <dt className="text-muted-foreground">Religion</dt>
                <dd>{profile.religion}</dd>
              </>
            )}
            {profile.caste && (
              <>
                <dt className="text-muted-foreground">Community</dt>
                <dd>{profile.caste}</dd>
              </>
            )}
          </dl>
        </div>
      )}
    </div>
  )
}
