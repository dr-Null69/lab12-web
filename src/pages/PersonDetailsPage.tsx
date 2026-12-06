import { ArrowLeft, Calendar, MapPin, User } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useGenres } from '@/features/movies/hooks/useGenres'
import {
  usePersonDetails,
  usePersonFilmography,
} from '@/features/people/hooks/usePersonDetails'
import { FilmographyGrid } from '@/features/people/ui/FilmographyGrid'
import { getErrorMessage, isApiError } from '@/shared/api/apiError'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Skeleton } from '@/shared/ui/Skeleton'

const BIO_PREVIEW_LENGTH = 450

function parsePersonId(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null
  const id = Number.parseInt(raw, 10)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function PersonDetailsSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-9 w-28" />
      <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="md:col-span-4 lg:col-span-3">
          <Skeleton className="aspect-3/4 w-full rounded-2xl" />
        </div>
        <div className="space-y-4 md:col-span-8 lg:col-span-9">
          <Skeleton className="h-9 w-1/2" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <div className="flex gap-4">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-44" />
          </div>
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  )
}

function PersonBiography({ biography }: { biography: string }) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!biography) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Біографія тимчасово відсутня.
      </p>
    )
  }

  const isLong = biography.length > BIO_PREVIEW_LENGTH
  const displayedText =
    isLong && !isExpanded
      ? `${biography.slice(0, BIO_PREVIEW_LENGTH).trimEnd()}...`
      : biography

  return (
    <div className="space-y-2">
      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
        {displayedText}
      </p>
      {isLong ? (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          {isExpanded ? 'Згорнути' : 'Читати повністю'}
        </button>
      ) : null}
    </div>
  )
}

export function PersonDetailsPage() {
  const { personId } = useParams()
  const navigate = useNavigate()
  const parsedPersonId = parsePersonId(personId)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [parsedPersonId])

  const personQuery = usePersonDetails(parsedPersonId)
  const genresQuery = useGenres()
  const filmographyQuery = usePersonFilmography(
    parsedPersonId,
    Boolean(personQuery.data),
  )

  const genresMap = useMemo(
    () =>
      new Map(
        (genresQuery.data ?? []).map((genre) => [genre.id, genre.name]),
      ),
    [genresQuery.data],
  )

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }
    navigate('/movies')
  }

  if (parsedPersonId === null) {
    return (
      <EmptyState
        title="Некоректний ідентифікатор актора"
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

  if (personQuery.isPending) {
    return <PersonDetailsSkeleton />
  }

  if (personQuery.isError) {
    if (isApiError(personQuery.error) && personQuery.error.status === 404) {
      return (
        <EmptyState
          title="Актора не знайдено"
          description="Профіль із таким ідентифікатором відсутній у базі TMDB."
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
        title="Не вдалося завантажити профіль актора"
        message={getErrorMessage(personQuery.error)}
        onRetry={() => void personQuery.refetch()}
        isRetrying={personQuery.isFetching}
      />
    )
  }

  const person = personQuery.data

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleBack}
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Назад
        </Button>

        <Link
          to="/movies"
          className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          Увесь каталог фільмів
        </Link>
      </div>

      <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="md:col-span-4 lg:col-span-3">
          <div className="aspect-3/4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
            {person.profileUrl ? (
              <img
                src={person.profileUrl}
                alt={person.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500">
                <User className="h-14 w-14" aria-hidden="true" />
                <span className="text-xs">Без фото</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5 md:col-span-8 lg:col-span-9">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {person.name}
              </h1>
              {person.knownForDepartment ? (
                <Badge variant="indigo">{person.knownForDepartment}</Badge>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
              {person.birthday ? (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>
                    {person.birthday}
                    {person.deathday ? ` — ${person.deathday}` : ''}
                  </span>
                </span>
              ) : null}
              {person.placeOfBirth ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>{person.placeOfBirth}</span>
                </span>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              Біографія
            </h2>
            <PersonBiography key={person.id} biography={person.biography} />
          </div>
        </div>
      </section>

      <FilmographyGrid
        movies={filmographyQuery.data}
        genresMap={genresMap}
        isPending={filmographyQuery.isPending}
        isError={filmographyQuery.isError}
        error={filmographyQuery.error}
        isFetching={filmographyQuery.isFetching}
        onRetry={() => void filmographyQuery.refetch()}
      />
    </div>
  )
}
