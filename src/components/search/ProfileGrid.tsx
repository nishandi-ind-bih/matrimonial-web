import { useEffect, useRef } from 'react'
import { Loader2 } from 'lucide-react'
import { ProfileCard } from './ProfileCard'
import { ProfileCardSkeleton } from './ProfileCardSkeleton'
import type { SearchProfile } from '@/types'

interface ProfileGridProps {
  profiles: SearchProfile[]
  isLoading: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean
  onLoadMore: () => void
}

export function ProfileGrid({
  profiles,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  onLoadMore,
}: ProfileGridProps) {
  const sentinelRef = useRef<HTMLDivElement>(null)

  // IntersectionObserver — fires onLoadMore when sentinel enters viewport
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          onLoadMore()
        }
      },
      { rootMargin: '200px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, onLoadMore])

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <ProfileCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (profiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground space-y-2">
        <p className="text-4xl">🔍</p>
        <p className="font-medium">No profiles found</p>
        <p className="text-sm">Try adjusting your filters or widening the age range.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {profiles.map((profile) => (
          <ProfileCard key={profile.profileId} profile={profile} />
        ))}
        {isFetchingNextPage &&
          Array.from({ length: 3 }).map((_, i) => <ProfileCardSkeleton key={`sk-${i}`} />)}
      </div>

      {/* Sentinel div — triggers next page load */}
      <div ref={sentinelRef} className="h-1" />

      {/* Manual load-more fallback when there's more but not fetching */}
      {hasNextPage && !isFetchingNextPage && (
        <div className="flex justify-center pt-2">
          <button
            onClick={onLoadMore}
            className="text-sm text-primary hover:underline underline-offset-4"
          >
            Load more
          </button>
        </div>
      )}

      {!hasNextPage && profiles.length > 0 && (
        <p className="text-center text-xs text-muted-foreground py-4 flex items-center justify-center gap-2">
          <Loader2 size={12} className="opacity-0" />
          You've seen all matching profiles
        </p>
      )}
    </div>
  )
}
