export function ProfileCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card animate-pulse">
      <div className="aspect-[4/3] rounded-t-xl bg-muted" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 bg-muted rounded" />
        <div className="h-3 w-1/2 bg-muted rounded" />
        <div className="h-3 w-2/3 bg-muted rounded" />
        <div className="h-5 w-20 bg-muted rounded-full" />
      </div>
    </div>
  )
}
