import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useGenres } from '@/features/movies/hooks/useGenres'
import { useMoviesCatalog } from '@/features/movies/hooks/useMoviesCatalog'
import {
  DEFAULT_CATALOG_FILTERS,
  buildCatalogSearchParams,
  parseCatalogSearchParams,
} from '@/features/movies/model/catalogFilters'
import type { CatalogFilters } from '@/features/movies/model/movie.types'
import { MovieCard } from '@/features/movies/ui/MovieCard'
import { MovieFilters } from '@/features/movies/ui/MovieFilters'
import { WatchlistButton } from '@/features/watchlist/ui/WatchlistButton'
import { getErrorMessage } from '@/shared/api/apiError'
import { usePreferencesStore } from '@/shared/store/usePreferencesStore'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Pagination } from '@/shared/ui/Pagination'
import { MovieCardSkeleton } from '@/shared/ui/Skeleton'

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [resetVersion, setResetVersion] = useState(0)

  const filters = useMemo(
    () => parseCatalogSearchParams(searchParams),
    [searchParams],
  )

  const viewMode = usePreferencesStore((state) => state.viewMode)
  const { data: genres = [] } = useGenres()
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useMoviesCatalog(filters)

  const genresMap = useMemo(
    () => new Map(genres.map((genre) => [genre.id, genre.name])),
    [genres],
  )

  const handleFiltersChange = useCallback(
    (next: Partial<CatalogFilters>) => {
      const hasFilterCriteriaChange =
        next.query !== undefined ||
        next.genreId !== undefined ||
        next.year !== undefined ||
        next.sort !== undefined

      const updated: CatalogFilters = {
        ...filters,
        ...next,
        page: hasFilterCriteriaChange ? 1 : (next.page ?? filters.page),
      }

      setSearchParams(buildCatalogSearchParams(updated))
    },
    [filters, setSearchParams],
  )

  const handleReset = useCallback(() => {
    setSearchParams(buildCatalogSearchParams(DEFAULT_CATALOG_FILTERS))
    setResetVersion((prev) => prev + 1)
  }, [setSearchParams])

  const handlePageChange = useCallback(
    (page: number) => {
      handleFiltersChange({ page })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [handleFiltersChange],
  )

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Каталог фільмів
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Шукайте фільми за назвою, фільтруйте за жанром та роком, сортуйте за
          рейтингом або популярністю.
        </p>
      </header>

      <MovieFilters
        key={resetVersion}
        filters={filters}
        genres={genres}
        onFiltersChange={handleFiltersChange}
        onReset={handleReset}
      />

      {isPending ? (
        <div
          aria-label="Завантаження каталогу фільмів"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Помилка завантаження каталогу"
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="Фільмів за заданими критеріями не знайдено"
          description="Спробуйте змінити пошуковий запит або скинути фільтри."
          action={
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Скинути фільтри
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
            <p>
              Знайдено результатів:{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {data.totalResults.toLocaleString('uk-UA')}
              </span>{' '}
              (сторінка {data.page} з {data.totalPages})
            </p>
            {isPlaceholderData && isFetching ? (
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Оновлення сторінки...
              </span>
            ) : null}
          </div>

          <div
            className={[
              viewMode === 'list'
                ? 'grid grid-cols-1 gap-4'
                : 'grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
              isPlaceholderData ? 'opacity-70 transition-opacity' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {data.items.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                genresMap={genresMap}
                viewMode={viewMode}
                actionSlot={
                  <WatchlistButton
                    movie={movie}
                    size="sm"
                    fullWidth={viewMode === 'grid'}
                  />
                }
              />
            ))}
          </div>

          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={handlePageChange}
            isDisabled={isFetching}
          />
        </div>
      )}
    </div>
  )
}
