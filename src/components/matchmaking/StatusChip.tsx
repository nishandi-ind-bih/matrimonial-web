import { capitalise } from '@/lib/utils'

const STYLES: Record<string, string> = {
  pending:   'bg-amber-50 text-amber-700 border-amber-200',
  accepted:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected:  'bg-red-50 text-red-600 border-red-200',
  expired:   'bg-muted text-muted-foreground border-border',
  withdrawn: 'bg-muted text-muted-foreground border-border',
}

interface StatusChipProps {
  status: string
}

export function StatusChip({ status }: StatusChipProps) {
  const style = STYLES[status] ?? 'bg-muted text-muted-foreground border-border'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-medium ${style}`}>
      {capitalise(status)}
    </span>
  )
}
