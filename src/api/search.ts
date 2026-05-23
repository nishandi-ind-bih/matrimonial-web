import { apiClient } from './client'
import type { SearchFilters, SearchResponse } from '@/types'

export async function searchProfiles(
  filters: SearchFilters,
  cursor?: string
): Promise<SearchResponse> {
  const res = await apiClient.get<SearchResponse>('/search/profiles', {
    params: { ...filters, cursor },
  })
  return res.data
}
