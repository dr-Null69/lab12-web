import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
} from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { useGenres } from '@/features/movies/hooks/useGenres'
import {
  useMovieCredits,
  useMovieDetails,
  useMovieRecommendations,
} from '@/features/movies/hooks/useMovieDetails'
import { CastList } from '@/features/movies/ui/CastList'
import { RecommendationsRow } from '@/features/movies/ui/RecommendationsRow'
import { MovieReviewSection } from '@/features/reviews/ui/ReviewList'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import { WatchlistButton } from '@/features/watchlist/ui/WatchlistButton'
import { getErrorMessage, isApiError } from '@/shared/api/apiError'
import { RatingBadge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Skeleton } from '@/shared/ui/Skeleton'

function parseMovieId(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null
  const id = Number.parseInt(raw, 10)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins} хв`
  if (mins === 0) return `${hours} год`
  return `${hours} год ${mins} хв`
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false
  return /^https?:\/\//i.test(url.trim())
}

function MovieDetailsSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-5 w-40" />
      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="md:col-span-4 lg:col-span-3">
          <Skeleton className="aspect-2/3 w-full rounded-2xl" />
        </div>
        <div className="space-y-4 md:col-span-8 lg:col-span-9">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function MovieDetailsPage() {
  const { movieId } = useParams()
  const parsedMovieId = parseMovieId(movieId)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [parsedMovieId])

  const movieQuery = useMovieDetails(parsedMovieId)
  const genresQuery = useGenres()
  const watchlistItem = useWatchlistStore((state) =>
    parsedMovieId !== null
      ? state.items.find((item) => item.id === parsedMovieId)
      : undefined,
  )
  const setWatchStatus = useWatchlistStore((state) => state.setWatchStatus)
  const isMovieLoaded = Boolean(movieQuery.data)

  const creditsQuery = useMovieCredits(parsedMovieId, isMovieLoaded)
  const recommendationsQuery = useMovieRecommendations(
    parsedMovieId,
    isMovieLoaded,
  )

  const genresMap = useMemo(
    () =>
      new Map(
        (genresQuery.data ?? []).map((genre) => [genre.id, genre.name]),
      ),
    [genresQuery.data],
  )

  if (parsedMovieId === null) {
    return (
      <EmptyState
        title="Некоректний ідентифікатор фільму"
        description="Перевірте посилання або поверніться до каталогу фільмів."
        action={
          <Link
            to="/movies"
            className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            До каталогу фільмів
          </Link>
        }
      />
    )
  }

  if (movieQuery.isPending) {
    return <MovieDetailsSkeleton />
  }

  if (movieQuery.isError) {
    if (isApiError(movieQuery.error) && movieQuery.error.status === 404) {
      return (
        <EmptyState
          title="Фільм не знайдено"
          description="Схоже, цього фільму не існує або його було видалено з бази TMDB."
          action={
            <Link
              to="/movies"
              className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Повернутися до каталогу
            </Link>
          }
        />
      )
    }

    return (
      <ErrorState
        title="Не вдалося завантажити інформацію про фільм"
        message={getErrorMessage(movieQuery.error)}
        onRetry={() => void movieQuery.refetch()}
        isRetrying={movieQuery.isFetching}
      />
    )
  }

  const movie = movieQuery.data
  const runtimeLabel = formatRuntime(movie.runtime)

  return (
    <div className="space-y-10">
      <div>
        <Link
          to="/movies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Назад до каталогу</span>
        </Link>
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-lg dark:border-slate-800">
        {movie.backdropUrl ? (
          <img
            src={movie.backdropUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/75"
        />

        <div className="relative z-10 grid gap-8 p-6 sm:p-8 md:grid-cols-12">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="aspect-2/3 overflow-hidden rounded-2xl border border-white/10 bg-slate-800 shadow-xl">
              {movie.posterUrl ? (
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                  <Film className="h-12 w-12" aria-hidden="true" />
                  <span className="text-xs">Без постера</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 md:col-span-8 lg:col-span-9">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                  {movie.title}
                </h1>
                {movie.originalTitle && movie.originalTitle !== movie.title ? (
                  <p className="text-sm text-slate-300">{movie.originalTitle}</p>
                ) : null}
                {movie.tagline ? (
                  <p className="text-sm italic text-indigo-300">
                    «{movie.tagline}»
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-200">
                <RatingBadge rating={movie.rating} />
                <span className="text-xs text-slate-400">
                  ({movie.voteCount.toLocaleString('uk-UA')} оцінок)
                </span>
                {movie.releaseYear ? (
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {movie.releaseYear}
                  </span>
                ) : null}
                {runtimeLabel ? (
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {runtimeLabel}
                  </span>
                ) : null}
              </div>

              {movie.genres.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <Link
                      key={genre.id}
                      to={`/movies?genre=${genre.id}`}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-slate-100 transition-colors hover:bg-indigo-500/30"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
                  Опис
                </h2>
                <p className="max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  {movie.overview || 'Опис фільму тимчасово відсутній.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <WatchlistButton movie={movie} />
                {watchlistItem ? (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() =>
                      setWatchStatus(
                        movie.id,
                        watchlistItem.status === 'watched'
                          ? 'planned'
                          : 'watched',
                      )
                    }
                    leftIcon={
                      watchlistItem.status === 'watched' ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock className="h-4 w-4" aria-hidden="true" />
                      )
                    }
                  >
                    {watchlistItem.status === 'watched'
                      ? 'Переглянуто'
                      : 'Хочу подивитись'}
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-slate-400">Дата виходу</dt>
                  <dd className="mt-0.5 font-medium text-white">
                    {movie.releaseDate || 'Невідомо'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Статус</dt>
                  <dd className="mt-0.5 font-medium text-white">
                    {movie.status || 'Невідомо'}
                  </dd>
                </div>
                {movie.budget > 0 ? (
                  <div>
                    <dt className="text-xs text-slate-400">Бюджет</dt>
                    <dd className="mt-0.5 font-medium text-white">
                      {formatUsd(movie.budget)}
                    </dd>
                  </div>
                ) : null}
                {movie.revenue > 0 ? (
                  <div>
                    <dt className="text-xs text-slate-400">Збори</dt>
                    <dd className="mt-0.5 font-medium text-white">
                      {formatUsd(movie.revenue)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {isSafeHttpUrl(movie.homepage) ? (
                <a
                  href={movie.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 transition-colors hover:text-indigo-200"
                >
                  <span>Офіційна сторінка фільму</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <MovieReviewSection movie={movie} />

      <CastList
        cast={creditsQuery.data}
        isPending={creditsQuery.isPending}
        isError={creditsQuery.isError}
        error={creditsQuery.error}
        isFetching={creditsQuery.isFetching}
        onRetry={() => void creditsQuery.refetch()}
      />

      <RecommendationsRow
        movies={recommendationsQuery.data}
        genresMap={genresMap}
        isPending={recommendationsQuery.isPending}
        isError={recommendationsQuery.isError}
        error={recommendationsQuery.error}
        isFetching={recommendationsQuery.isFetching}
        onRetry={() => void recommendationsQuery.refetch()}
      />
    </div>
  )
}
