import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Heart, Send } from 'lucide-react'
import { getInbox, getSent } from '@/api/matchmaking'
import { RequestCard } from '@/components/matchmaking/RequestCard'
import { RequestListSkeleton } from '@/components/matchmaking/RequestListSkeleton'
import { cn } from '@/lib/utils'

type Tab = 'inbox' | 'sent'

export function InboxPage() {
  const [tab, setTab] = useState<Tab>('inbox')

  const inboxQuery = useQuery({
    queryKey: ['matchmaking', 'inbox'],
    queryFn: () => getInbox(0, 50),
  })

  const sentQuery = useQuery({
    queryKey: ['matchmaking', 'sent'],
    queryFn: () => getSent(0, 50),
  })

  const activeQuery = tab === 'inbox' ? inboxQuery : sentQuery
  const items = activeQuery.data ?? []

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-5">
      {/* Header */}
      <h1 className="text-2xl font-semibold">Requests</h1>

      {/* Tabs */}
      <div className="flex border-b">
        <button
          onClick={() => setTab('inbox')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
            tab === 'inbox'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Heart size={15} />
          Received
          {inboxQuery.data && inboxQuery.data.length > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {inboxQuery.data.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('sent')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
            tab === 'sent'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Send size={15} />
          Sent
          {sentQuery.data && sentQuery.data.length > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-muted text-muted-foreground text-xs font-bold">
              {sentQuery.data.length}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      {activeQuery.isLoading && <RequestListSkeleton />}

      {activeQuery.isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Could not load requests. Try again.
        </div>
      )}

      {!activeQuery.isLoading && !activeQuery.isError && items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground space-y-2">
          {tab === 'inbox' ? (
            <>
              <p className="text-4xl">💌</p>
              <p className="font-medium">No requests yet</p>
              <p className="text-sm">When someone sends you a request it will appear here.</p>
            </>
          ) : (
            <>
              <p className="text-4xl">📨</p>
              <p className="font-medium">No sent requests</p>
              <p className="text-sm">Discover profiles and send your first request.</p>
            </>
          )}
        </div>
      )}

      {!activeQuery.isLoading && items.length > 0 && (
        <div className="space-y-3">
          {items.map((req) => (
            <RequestCard
              key={req.id}
              request={req}
              perspective={tab}
            />
          ))}
        </div>
      )}
    </div>
  )
}
