import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useInfiniteSearch } from '@/hooks/useInfiniteSearch'
import { useSearchFilters } from '@/hooks/useSearchFilters'
import { SearchFiltersPanel } from '@/components/search/SearchFilters'
import { ProfileGrid } from '@/components/search/ProfileGrid'
import { Button } from '@/components/ui/button'
import type { SearchProfile } from '@/types'

export function DiscoverPage() {
  const [filters, setFilters] = useSearchFilters()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    isError,
  } = useInfiniteSearch(filters)

  const profiles: SearchProfile[] = data?.pages.flatMap((p) => p.profiles) ?? []

  const activeFilterCount = Object.values(filters).filter(
    (v) => v != null && v !== ''
  ).length

  function handleFiltersChange(next: typeof filters) {
    setFilters(next)
    setMobileFiltersOpen(false)
  }

  return (
    <div className="flex h-full">
      {/* ── Desktop filter sidebar ───────────────────────────── */}
      <aside className="hidden lg:block w-64 flex-shrink-0 border-r overflow-y-auto p-5">
        <SearchFiltersPanel filters={filters} onChange={handleFiltersChange} />
      </aside>

      {/* ── Main content ─────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 space-y-4">
          {/* Header row */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold">Discover</h1>
              {profiles.length > 0 && !isLoading && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {profiles.length}{hasNextPage ? '+' : ''} profiles
                </p>
              )}
            </div>

            {/* Mobile filter button */}
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden flex items-center gap-2"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal size={14} />
              Filters
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(filters).map(([key, value]) => {
                if (value == null || value === '') return null
                return (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border bg-primary/5 text-primary text-xs font-medium"
                  >
                    {key}: {String(value)}
                    <button
                      type="button"
                      onClick={() => {
                        const next = { ...filters }
                        delete (next as Record<string, unknown>)[key]
                        setFilters(next)
                      }}
                      aria-label={`Remove ${key} filter`}
                      className="hover:text-destructive transition-colors"
                    >
                      <X size={10} />
                    </button>
                  </span>
                )
              })}
              <button
                type="button"
                onClick={() => setFilters({})}
                className="text-xs text-muted-foreground hover:text-destructive underline-offset-4 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              Could not load profiles. Check your connection and try again.
            </div>
          )}

          {/* Grid */}
          <ProfileGrid
            profiles={profiles}
            isLoading={isLoading}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={!!hasNextPage}
            onLoadMore={fetchNextPage}
          />
        </div>
      </div>

      {/* ── Mobile filter sheet ───────────────────────────────── */}
      {mobileFiltersOpen && (
        <>
          {/* Backdrop */}
          <div
            className="lg:hidden fixed inset-0 bg-black/40 z-40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          {/* Sheet */}
          <div className="lg:hidden fixed inset-y-0 right-0 w-80 bg-background border-l shadow-xl z-50 overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-5">
              <span className="font-semibold text-sm">Filters</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-md hover:bg-accent transition-colors"
                aria-label="Close filters"
              >
                <X size={18} />
              </button>
            </div>
            <SearchFiltersPanel filters={filters} onChange={handleFiltersChange} />
          </div>
        </>
      )}
    </div>
  )
}
