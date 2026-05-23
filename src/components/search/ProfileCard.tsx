import { Link } from 'react-router-dom'
import { ShieldCheck, User } from 'lucide-react'
import { ConditionBadge } from '@/components/profile/ConditionBadge'
import { DistanceBadge } from './DistanceBadge'
import { capitalise } from '@/lib/utils'
import type { SearchProfile } from '@/types'

interface ProfileCardProps {
  profile: SearchProfile
}

export function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Link
      to={`/app/profile/${profile.profileId}`}
      className="group flex flex-col rounded-xl border bg-card hover:shadow-md hover:border-primary/30 transition-all"
    >
      {/* Photo area */}
      <div className="relative aspect-[4/3] rounded-t-xl overflow-hidden bg-muted flex items-center justify-center">
        <User size={40} className="text-muted-foreground/40" />
        {profile.verified && (
          <span className="absolute top-2 right-2 flex items-center gap-1 bg-white/90 text-emerald-700 text-xs font-medium px-1.5 py-0.5 rounded-full shadow-sm">
            <ShieldCheck size={11} />
            Verified
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col gap-2 p-3">
        <div>
          <p className="font-semibold text-sm leading-tight truncate group-hover:text-primary transition-colors">
            {profile.displayName}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {profile.age} · {capitalise(profile.gender)}
          </p>
        </div>

        <p className="text-xs text-muted-foreground truncate">
          {[profile.city, profile.state].filter(Boolean).join(', ')}
        </p>

        {profile.conditionTypes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {profile.conditionTypes.map((type) => (
              <ConditionBadge key={type} conditionType={type} size="sm" />
            ))}
          </div>
        )}

        {profile.bio && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {profile.bio}
          </p>
        )}

        <DistanceBadge distanceKm={profile.distanceKm} />
      </div>
    </Link>
  )
}
