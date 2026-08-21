'use client';

import { useQuery } from '@tanstack/react-query';
import { api, qs } from '@/lib/api';
import { useFilters } from '@/context/FilterContext';

/** Reusable React Query hook for filtered GET endpoints. */
export function useFilteredQuery(key, path, options = {}) {
  const { filters } = useFilters();
  return useQuery({
    queryKey: [...key, filters],
    queryFn: () => api.get(`${path}${qs(filters)}`),
    keepPreviousData: true,
    ...options,
  });
}

export default useFilteredQuery;
