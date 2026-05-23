import { MessageCircle } from 'lucide-react'

export function ChatPage() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <MessageCircle size={24} className="text-primary" />
        <h1 className="text-2xl font-semibold">Chat</h1>
      </div>
      <div className="rounded-lg border bg-muted/30 p-12 text-center">
        <p className="text-muted-foreground">Real-time chat — coming in W5</p>
      </div>
    </div>
  )
}
