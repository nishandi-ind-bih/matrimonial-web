import { Heart } from 'lucide-react'

export function InboxPage() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Heart size={24} className="text-primary" />
        <h1 className="text-2xl font-semibold">Inbox</h1>
      </div>
      <div className="rounded-lg border bg-muted/30 p-12 text-center">
        <p className="text-muted-foreground">Matchmaking inbox — coming in W4</p>
      </div>
    </div>
  )
}
