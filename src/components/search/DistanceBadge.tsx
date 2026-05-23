import { MapPin } from 'lucide-react'
import { formatDistance } from '@/lib/utils'

interface DistanceBadgeProps {
  distanceKm: number | null
}

export function DistanceBadge({ distanceKm }: DistanceBadgeProps) {
  const label = formatDistance(distanceKm)
  if (!label) return null
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <MapPin size={11} />
      {label}
    </span>
  )
}
