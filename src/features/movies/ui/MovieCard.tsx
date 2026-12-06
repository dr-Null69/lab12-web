import { Calendar, Film } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { usePrefetchMovie } from '@/features/movies/hooks/usePrefetchMovie'
import type { Movie } from '@/features/movies/model/movie.types'
import type { CatalogViewMode } from '@/shared/store/usePreferencesStore'
import { Badge, RatingBadge } from '@/shared/ui/Badge'

export interface MovieCardProps {
  movie: Movie
  genresMap?: ReadonlyMap<number, string>
  viewMode?: CatalogViewMode
  actionSlot?: ReactNode
}

export function MovieCard({
  movie,
  genresMap,
  viewMode = 'grid',
  actionSlot,
}: MovieCardProps) {
  const prefetchMovie = usePrefetchMovie()

  const genreNames = movie.genreIds
    .map((id) => genresMap?.get(id))
    .filter((name): name is string => Boolean(name))
    .slice(0, 2)

  const handlePrefetch = () => {
    prefetchMovie(movie.id)
  }

  if (viewMode === 'list') {
    return (
      <article
        onMouseEnter={handlePrefetch}
        onFocus={handlePrefetch}
        className="group flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md sm:flex-row dark:border-slate-800 dark:bg-slate-900"
      >
        <Link
          to={`/movies/${movie.id}`}
          className="relative aspect-2/3 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-32 dark:bg-slate-800"
        >
          {movie.posterUrl ? (
            <img
              src={movie.posterUrl}
              alt={movie.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400 dark:text-slate-500">
              <Film className="h-8 w-8" aria-hidden="true" />
            </div>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Link
                to={`/movies/${movie.id}`}
                className="text-lg font-semibold text-slate-900 transition-colors hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
              >
                {movie.title}
              </Link>
              <RatingBadge rating={movie.rating} />
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {movie.releaseYear ? (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {movie.releaseYear}
                </span>
              ) : null}
              {genreNames.map((name) => (
                <Badge key={name} variant="neutral">
                  {name}
                </Badge>
              ))}
            </div>

            <p className="mt-2.5 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
              {movie.overview || 'Опис фільму відсутній.'}
            </p>
          </div>

          {actionSlot ? <div className="flex items-center gap-2">{actionSlot}</div> : null}
        </div>
      </article>
    )
  }

  return (
    <article
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <Link
        to={`/movies/${movie.id}`}
        className="relative aspect-2/3 w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={movie.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500">
            <Film className="h-10 w-10" aria-hidden="true" />
            <span className="text-xs">Без постера</span>
          </div>
        )}
        <div className="absolute top-2.5 right-2.5">
          <RatingBadge rating={movie.rating} className="shadow-sm" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <Link
            to={`/movies/${movie.id}`}
            className="line-clamp-2 text-base font-semibold text-slate-900 transition-colors hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
          >
            {movie.title}
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {movie.releaseYear ? (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {movie.releaseYear}
              </span>
            ) : null}
            {genreNames.map((name) => (
              <Badge key={name} variant="neutral">
                {name}
              </Badge>
            ))}
          </div>
        </div>

        {actionSlot ? <div className="pt-1">{actionSlot}</div> : null}
      </div>
    </article>
  )
}
