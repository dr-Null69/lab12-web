import { Sparkles } from 'lucide-react'
import type { Movie } from '@/features/movies/model/movie.types'
import { WatchlistButton } from '@/features/watchlist/ui/WatchlistButton'
import { getErrorMessage } from '@/shared/api/apiError'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { MovieCardSkeleton } from '@/shared/ui/Skeleton'
import { MovieCard } from './MovieCard'

export interface RecommendationsRowProps {
  movies: Movie[] | undefined
  genresMap: ReadonlyMap<number, string>
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

export function RecommendationsRow({
  movies,
  genresMap,
  isPending,
  isError,
  error,
  isFetching,
  onRetry,
}: RecommendationsRowProps) {
  const visibleMovies = movies?.slice(0, 8) ?? []

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-indigo-500" aria-hidden="true" />
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Схожі та рекомендовані фільми
        </h2>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={onRetry}
          isRetrying={isFetching}
        />
      ) : visibleMovies.length === 0 ? (
        <EmptyState title="Рекомендацій до цього фільму поки немає" />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {visibleMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              genresMap={genresMap}
              actionSlot={<WatchlistButton movie={movie} size="sm" fullWidth />}
            />
          ))}
        </div>
      )}
    </section>
  )
}
