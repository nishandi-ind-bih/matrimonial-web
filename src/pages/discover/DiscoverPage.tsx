import { Search } from 'lucide-react'

export function DiscoverPage() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Search size={24} className="text-primary" />
        <h1 className="text-2xl font-semibold">Discover</h1>
      </div>
      <div className="rounded-lg border bg-muted/30 p-12 text-center">
        <p className="text-muted-foreground">Search &amp; discover — coming in W3</p>
      </div>
    </div>
  )
}
