import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { SearchFilters } from '@/types'

const NUM_KEYS = ['minAge', 'maxAge', 'radiusKm', 'latitude', 'longitude'] as const

export function useSearchFilters(): [SearchFilters, (f: SearchFilters) => void] {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: SearchFilters = {}
  searchParams.forEach((value, key) => {
    if (!value) return
    if ((NUM_KEYS as readonly string[]).includes(key)) {
      (filters as Record<string, unknown>)[key] = Number(value)
    } else {
      (filters as Record<string, unknown>)[key] = value
    }
  })

  const setFilters = useCallback(
    (next: SearchFilters) => {
      const params: Record<string, string> = {}
      Object.entries(next).forEach(([k, v]) => {
        if (v != null && v !== '') params[k] = String(v)
      })
      setSearchParams(params, { replace: true })
    },
    [setSearchParams]
  )

  return [filters, setFilters]
}
