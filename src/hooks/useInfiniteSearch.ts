import { useInfiniteQuery } from '@tanstack/react-query'
import { searchProfiles } from '@/api/search'
import type { SearchFilters } from '@/types'

export function useInfiniteSearch(filters: SearchFilters) {
  return useInfiniteQuery({
    queryKey: ['search', filters],
    queryFn: ({ pageParam }) =>
      searchProfiles(filters, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.hasMore ? last.nextCursor ?? undefined : undefined),
  })
}
