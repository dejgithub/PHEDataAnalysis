'use client';

import { createContext, useContext, useMemo, useState } from 'react';

/**
 * Global filter state shared by dashboard, OCAT, summary and reports pages.
 * Changing any filter instantly re-fetches every React Query on screen.
 */
const FilterContext = createContext(null);

export const EMPTY_FILTERS = { region: '', zone: '', woreda: '', kebele: '', cboName: '', dateFrom: '', dateTo: '' };

export function FilterProvider({ children }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const value = useMemo(
    () => ({
      filters,
      setFilter: (key, val) => setFilters((f) => ({ ...f, [key]: val })),
      reset: () => setFilters(EMPTY_FILTERS),
    }),
    [filters]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  return useContext(FilterContext);
}
