import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Edit2, Eye, EyeOff, MapPin, ShieldCheck, X } from 'lucide-react'
import { getMyProfile, updatePrivacy } from '@/api/profile'
import { PhotoUploader } from '@/components/profile/PhotoUploader'
import { ConditionBadge } from '@/components/profile/ConditionBadge'
import { VerificationBanner } from '@/components/profile/VerificationBanner'
import { ProfileForm } from '@/components/profile/ProfileForm'
import { Button } from '@/components/ui/button'
import { capitalise } from '@/lib/utils'

export function MyProfilePage() {
  const [editing, setEditing] = useState(false)
  const queryClient = useQueryClient()

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: getMyProfile,
  })

  const privacyMutation = useMutation({
    mutationFn: (visible: boolean) => updatePrivacy(visible),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile', 'me'] }),
  })

  if (isLoading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded" />
        <div className="h-28 w-28 rounded-full bg-muted mx-auto" />
        <div className="h-4 w-64 bg-muted rounded mx-auto" />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Profile</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setEditing((e) => !e)}
        >
          {editing ? (
            <><X size={14} className="mr-1.5" />Cancel</>
          ) : (
            <><Edit2 size={14} className="mr-1.5" />Edit</>
          )}
        </Button>
      </div>

      {/* Verification banner */}
      {!profile.verified && <VerificationBanner />}

      {/* Photo + identity */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 rounded-xl border bg-card p-6">
        <PhotoUploader currentPhotoUrl={profile.photoUrl} size="lg" />

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h2 className="text-xl font-semibold">{profile.displayName}</h2>
            {profile.verified && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                <ShieldCheck size={14} />Verified
              </span>
            )}
          </div>

          <p className="text-muted-foreground text-sm">
            {profile.age} · {capitalise(profile.gender)}
          </p>

          {(profile.city || profile.state) && (
            <p className="flex items-center gap-1 text-sm text-muted-foreground justify-center sm:justify-start">
              <MapPin size={13} />
              {[profile.city, profile.state].filter(Boolean).join(', ')}
            </p>
          )}

          {profile.conditions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start pt-1">
              {profile.conditions.map((c) => (
                <ConditionBadge
                  key={c.id}
                  conditionType={c.conditionType}
                  verified={c.verified}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* About */}
      {profile.bio && !editing && (
        <div className="rounded-xl border bg-card p-6 space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">About</h3>
          <p className="text-sm leading-relaxed">{profile.bio}</p>
        </div>
      )}

      {/* Extra details — view mode */}
      {!editing && (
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
            {profile.dateOfBirth && (
              <>
                <dt className="text-muted-foreground">Date of birth</dt>
                <dd>{new Date(profile.dateOfBirth).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
              </>
            )}
            {profile.country && (
              <>
                <dt className="text-muted-foreground">Country</dt>
                <dd>{profile.country}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      {/* Edit form */}
      {editing && (
        <div className="rounded-xl border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-5">Edit profile</h3>
          <ProfileForm
            profile={profile}
            onSaved={() => setEditing(false)}
            submitLabel="Save changes"
          />
        </div>
      )}

      {/* Privacy settings */}
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Privacy</h3>
          <p className="text-xs text-muted-foreground mt-1">
            When enabled, people who accept your request can see your email, mobile, and photo.
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium">
            {profile.privateDataVisible
              ? <Eye size={16} className="text-emerald-600" />
              : <EyeOff size={16} className="text-muted-foreground" />}
            <span>Share my contact details</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={profile.privateDataVisible}
            disabled={privacyMutation.isPending}
            onClick={() => privacyMutation.mutate(!profile.privateDataVisible)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 ${
              profile.privateDataVisible ? 'bg-primary' : 'bg-muted-foreground/30'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                profile.privateDataVisible ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {privacyMutation.isError && (
          <p className="text-xs text-destructive">Failed to update. Try again.</p>
        )}
      </div>
    </div>
  )
}
