import { Clapperboard } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MovieCard } from '@/features/movies/ui/MovieCard'
import type { FilmographyMovie } from '@/features/people/model/person.types'
import { getErrorMessage } from '@/shared/api/apiError'
import { Badge } from '@/shared/ui/Badge'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { MovieCardSkeleton } from '@/shared/ui/Skeleton'

export type FilmographySortOption = 'popularity' | 'newest' | 'rating'

export interface FilmographyGridProps {
  movies: FilmographyMovie[] | undefined
  genresMap: ReadonlyMap<number, string>
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

export function FilmographyGrid({
  movies,
  genresMap,
  isPending,
  isError,
  error,
  isFetching,
  onRetry,
}: FilmographyGridProps) {
  const [sortBy, setSortBy] = useState<FilmographySortOption>('popularity')

  const sortedMovies = useMemo(() => {
    const list = [...(movies ?? [])]
    switch (sortBy) {
      case 'newest':
        return list.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating)
      case 'popularity':
      default:
        return list.sort((a, b) => b.popularity - a.popularity)
    }
  }, [movies, sortBy])

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clapperboard className="h-5 w-5 text-indigo-500" aria-hidden="true" />
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Фільмографія
          </h2>
          {sortedMovies.length > 0 ? (
            <Badge variant="neutral">{sortedMovies.length}</Badge>
          ) : null}
        </div>

        {sortedMovies.length > 1 ? (
          <div className="flex items-center gap-2">
            <label
              htmlFor="filmography-sort"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Сортувати:
            </label>
            <select
              id="filmography-sort"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as FilmographySortOption)
              }
              className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="popularity">За популярністю</option>
              <option value="newest">Спочатку новіші</option>
              <option value="rating">За рейтингом</option>
            </select>
          </div>
        ) : null}
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={onRetry}
          isRetrying={isFetching}
        />
      ) : sortedMovies.length === 0 ? (
        <EmptyState title="Фільмографія цього актора поки порожня" />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {sortedMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              genresMap={genresMap}
              actionSlot={
                movie.character ? (
                  <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    Роль:{' '}
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {movie.character}
                    </span>
                  </p>
                ) : null
              }
            />
          ))}
        </div>
      )}
    </section>
  )
}
