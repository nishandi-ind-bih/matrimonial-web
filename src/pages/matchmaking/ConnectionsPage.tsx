import { useQuery } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import { getConnections } from '@/api/matchmaking'
import { ConnectionCard } from '@/components/matchmaking/ConnectionCard'
import { RequestListSkeleton } from '@/components/matchmaking/RequestListSkeleton'

export function ConnectionsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['matchmaking', 'connections'],
    queryFn: () => getConnections(0, 50),
  })

  const connections = data ?? []

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-5">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-semibold">Connections</h1>
        {connections.length > 0 && (
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
            {connections.length}
          </span>
        )}
      </div>

      {isLoading && <RequestListSkeleton />}

      {isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Could not load connections. Try again.
        </div>
      )}

      {!isLoading && !isError && connections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground space-y-2">
          <Users size={40} className="opacity-30" />
          <p className="font-medium">No connections yet</p>
          <p className="text-sm">Accept or receive requests to start connecting.</p>
        </div>
      )}

      {!isLoading && connections.length > 0 && (
        <div className="space-y-3">
          {connections.map((conn) => (
            <ConnectionCard key={conn.id} connection={conn} />
          ))}
        </div>
      )}
    </div>
  )
}
