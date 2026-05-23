import { ShieldCheck } from 'lucide-react'
import { capitalise } from '@/lib/utils'

interface ConditionBadgeProps {
  conditionType: string
  verified?: boolean
  size?: 'sm' | 'md'
}

export function ConditionBadge({ conditionType, verified = false, size = 'md' }: ConditionBadgeProps) {
  const label = capitalise(conditionType)
  const base = size === 'sm'
    ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium'
    : 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium'

  return (
    <span className={`${base} bg-rose-50 text-rose-700 border border-rose-200`}>
      {label}
      {verified && (
        <ShieldCheck size={size === 'sm' ? 10 : 12} className="text-rose-500" aria-label="Verified" />
      )}
    </span>
  )
}
