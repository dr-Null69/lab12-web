import { LayoutGrid, List, RotateCcw, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  MOVIE_SORT_OPTIONS,
  hasActiveCatalogFilters,
} from '@/features/movies/model/catalogFilters'
import type {
  CatalogFilters,
  Genre,
  MovieSortOption,
} from '@/features/movies/model/movie.types'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { usePreferencesStore } from '@/shared/store/usePreferencesStore'
import { Button } from '@/shared/ui/Button'

export interface MovieFiltersProps {
  filters: CatalogFilters
  genres: Genre[]
  onFiltersChange: (next: Partial<CatalogFilters>) => void
  onReset: () => void
}

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1960 + 1 },
  (_, index) => CURRENT_YEAR - index,
)

export function MovieFilters({
  filters,
  genres,
  onFiltersChange,
  onReset,
}: MovieFiltersProps) {
  const [searchInput, setSearchInput] = useState(filters.query)
  const debouncedSearch = useDebounce(searchInput, 400)
  const prevDebouncedRef = useRef(debouncedSearch.trim())

  const viewMode = usePreferencesStore((state) => state.viewMode)
  const setViewMode = usePreferencesStore((state) => state.setViewMode)
  const recentSearches = usePreferencesStore((state) => state.recentSearches)
  const addRecentSearch = usePreferencesStore((state) => state.addRecentSearch)
  const clearRecentSearches = usePreferencesStore(
    (state) => state.clearRecentSearches,
  )

  useEffect(() => {
    const normalized = debouncedSearch.trim()
    if (normalized === prevDebouncedRef.current) return
    prevDebouncedRef.current = normalized

    if (normalized !== filters.query) {
      onFiltersChange({ query: normalized, page: 1 })
    }
    if (normalized.length >= 2) {
      addRecentSearch(normalized)
    }
  }, [debouncedSearch, filters.query, onFiltersChange, addRecentSearch])

  const handleClearSearch = () => {
    setSearchInput('')
    onFiltersChange({ query: '', page: 1 })
  }

  const handleSelectRecent = (term: string) => {
    setSearchInput(term)
    onFiltersChange({ query: term, page: 1 })
  }

  const handleReset = () => {
    setSearchInput('')
    onReset()
  }

  const hasActiveFilters = hasActiveCatalogFilters(filters)

  return (
    <section
      aria-label="Фільтри каталогу фільмів"
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <label htmlFor="catalog-search" className="sr-only">
            Пошук фільмів за назвою
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Пошук фільмів за назвою..."
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {searchInput ? (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Очистити пошук"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="md:col-span-3">
          <label htmlFor="catalog-genre" className="sr-only">
            Жанр
          </label>
          <select
            id="catalog-genre"
            value={filters.genreId ?? ''}
            onChange={(event) => {
              const raw = event.target.value
              onFiltersChange({
                genreId: raw ? Number.parseInt(raw, 10) : null,
                page: 1,
              })
            }}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Усі жанри</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="catalog-year" className="sr-only">
            Рік випуску
          </label>
          <select
            id="catalog-year"
            value={filters.year ?? ''}
            onChange={(event) => {
              const raw = event.target.value
              onFiltersChange({
                year: raw ? Number.parseInt(raw, 10) : null,
                page: 1,
              })
            }}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Усі роки</option>
            {YEAR_OPTIONS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="catalog-sort" className="sr-only">
            Сортування
          </label>
          <select
            id="catalog-sort"
            value={filters.sort}
            onChange={(event) =>
              onFiltersChange({
                sort: event.target.value as MovieSortOption,
                page: 1,
              })
            }
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {MOVIE_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {recentSearches.length > 0 ? (
            <>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Нещодавні пошуки:
              </span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleSelectRecent(term)}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={clearRecentSearches}
                className="text-xs text-slate-400 underline-offset-2 hover:text-slate-700 hover:underline dark:hover:text-slate-200"
              >
                Очистити
              </button>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Скинути фільтри
            </Button>
          ) : null}

          <div
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800"
            role="group"
            aria-label="Режим відображення"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Сітка"
              aria-pressed={viewMode === 'grid'}
              className={[
                'rounded-md p-1.5 transition-colors',
                viewMode === 'grid'
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              ].join(' ')}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Список"
              aria-pressed={viewMode === 'list'}
              className={[
                'rounded-md p-1.5 transition-colors',
                viewMode === 'list'
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              ].join(' ')}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
