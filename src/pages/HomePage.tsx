import {
  ArrowRight,
  Award,
  Bookmark,
  Calendar,
  Flame,
  Search,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { useGenres } from '@/features/movies/hooks/useGenres'
import { usePrefetchMovie } from '@/features/movies/hooks/usePrefetchMovie'
import { useTopRatedMovies } from '@/features/movies/hooks/useTopRatedMovies'
import { useTrendingMovies } from '@/features/movies/hooks/useTrendingMovies'
import type { Movie } from '@/features/movies/model/movie.types'
import { MovieCard } from '@/features/movies/ui/MovieCard'
import { WatchlistButton } from '@/features/watchlist/ui/WatchlistButton'
import { getErrorMessage } from '@/shared/api/apiError'
import { usePreferencesStore } from '@/shared/store/usePreferencesStore'
import { Badge, RatingBadge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { MovieCardSkeleton, Skeleton } from '@/shared/ui/Skeleton'

interface MovieShowcaseSectionProps {
  title: string
  subtitle: string
  viewAllTo: string
  icon: ReactNode
  movies: Movie[] | undefined
  genresMap: ReadonlyMap<number, string>
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
  emptyTitle: string
}

function MovieShowcaseSection({
  title,
  subtitle,
  viewAllTo,
  icon,
  movies,
  genresMap,
  isPending,
  isError,
  error,
  isFetching,
  onRetry,
  emptyTitle,
}: MovieShowcaseSectionProps) {
  const visibleMovies = movies?.slice(0, 8) ?? []

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {icon}
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              {title}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          <span>Дивитись усі</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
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
      ) : visibleMovies.length === 0 ? (
        <EmptyState title={emptyTitle} />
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

export function HomePage() {
  const [searchInput, setSearchInput] = useState('')
  const navigate = useNavigate()
  const addRecentSearch = usePreferencesStore((state) => state.addRecentSearch)
  const prefetchMovie = usePrefetchMovie()

  const genresQuery = useGenres()
  const trendingQuery = useTrendingMovies()
  const topRatedQuery = useTopRatedMovies()

  const genres = genresQuery.data ?? []
  const genresMap = useMemo(
    () =>
      new Map(
        (genresQuery.data ?? []).map((genre) => [genre.id, genre.name]),
      ),
    [genresQuery.data],
  )

  const featuredMovie = trendingQuery.data?.[0]

  const handleQuickSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = searchInput.trim()

    if (!trimmed) {
      navigate('/movies')
      return
    }

    if (trimmed.length >= 2) {
      addRecentSearch(trimmed)
    }
    navigate(`/movies?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 text-white shadow-lg dark:border-slate-800">
        {featuredMovie?.backdropUrl ? (
          <img
            src={featuredMovie.backdropUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/60"
        />

        <div className="relative z-10 grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="indigo" className="bg-indigo-500/20 text-indigo-200">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Фільм дня</span>
              </Badge>
              {featuredMovie ? (
                <>
                  <RatingBadge rating={featuredMovie.rating} />
                  {featuredMovie.releaseYear ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-300">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {featuredMovie.releaseYear}
                    </span>
                  ) : null}
                </>
              ) : null}
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {featuredMovie ? featuredMovie.title : 'Відкривайте світ кіно'}
              </h1>
              <p className="line-clamp-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {featuredMovie?.overview ||
                  'Досліджуйте новинки та класику світового кіно, знаходьте улюблених акторів, формуйте власний watchlist та діліться оцінками.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {featuredMovie ? (
                <Link
                  to={`/movies/${featuredMovie.id}`}
                  onMouseEnter={() => prefetchMovie(featuredMovie.id)}
                  onFocus={() => prefetchMovie(featuredMovie.id)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
                >
                  <span>Детальніше про фільм</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}

              <Link
                to="/movies"
                className="inline-flex h-10 items-center rounded-lg border border-white/20 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                Увесь каталог
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur lg:col-span-5">
            <h2 className="text-sm font-semibold tracking-wide text-slate-200 uppercase">
              Швидкий пошук фільмів
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Знайдіть стрічку за назвою або перейдіть до розширених фільтрів.
            </p>

            <form onSubmit={handleQuickSearch} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <label htmlFor="home-quick-search" className="sr-only">
                  Назва фільму
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="home-quick-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Наприклад, Dune або Inception..."
                  className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 pr-3 pl-9 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Знайти
              </Button>
            </form>
          </div>
        </div>
      </section>

      <section aria-label="Популярні жанри" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Огляд за жанрами
          </h2>
        </div>

        {genresQuery.isPending ? (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton key={index} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        ) : genres.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Link
                key={genre.id}
                to={`/movies?genre=${genre.id}`}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
              >
                {genre.name}
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <MovieShowcaseSection
        title="У тренді цього тижня"
        subtitle="Найпопулярніші фільми, які зараз обговорюють глядачі."
        viewAllTo="/movies?sort=popularity.desc"
        icon={
          <Flame
            className="h-5 w-5 text-amber-500"
            aria-hidden="true"
          />
        }
        movies={trendingQuery.data}
        genresMap={genresMap}
        isPending={trendingQuery.isPending}
        isError={trendingQuery.isError}
        error={trendingQuery.error}
        isFetching={trendingQuery.isFetching}
        onRetry={() => void trendingQuery.refetch()}
        emptyTitle="Трендові фільми тимчасово недоступні"
      />

      <MovieShowcaseSection
        title="Найвищий рейтинг"
        subtitle="Стрічки з найкращими оцінками глядачів за весь час."
        viewAllTo="/movies?sort=vote_average.desc"
        icon={
          <Award
            className="h-5 w-5 text-emerald-500"
            aria-hidden="true"
          />
        }
        movies={topRatedQuery.data}
        genresMap={genresMap}
        isPending={topRatedQuery.isPending}
        isError={topRatedQuery.isError}
        error={topRatedQuery.error}
        isFetching={topRatedQuery.isFetching}
        onRetry={() => void topRatedQuery.refetch()}
        emptyTitle="Список високорейтингових фільмів порожній"
      />

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:flex-row sm:items-center dark:border-indigo-500/20 dark:bg-indigo-950/30">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
            <Bookmark className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold">Зберігайте фільми на потім</h2>
          </div>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Ведіть власний Watchlist, групуйте фільми в тематичні добірки та
            залишайте особисті оцінки й відгуки після перегляду.
          </p>
        </div>

        <Link
          to="/watchlist"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <span>Відкрити Watchlist</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  )
}
