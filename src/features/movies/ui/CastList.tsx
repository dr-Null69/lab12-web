import { User, Users } from 'lucide-react'
import { Link } from 'react-router'
import type { CastMember } from '@/features/movies/model/movie.types'
import { getErrorMessage } from '@/shared/api/apiError'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Skeleton } from '@/shared/ui/Skeleton'

export interface CastListProps {
  cast: CastMember[] | undefined
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

export function CastList({
  cast,
  isPending,
  isError,
  error,
  isFetching,
  onRetry,
}: CastListProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="h-5 w-5 text-indigo-500" aria-hidden="true" />
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Акторський склад
        </h2>
      </div>

      {isPending ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <Skeleton className="aspect-3/4 w-full rounded-none" />
              <div className="space-y-2 p-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={onRetry}
          isRetrying={isFetching}
        />
      ) : !cast || cast.length === 0 ? (
        <EmptyState
          title="Інформація про акторський склад відсутня"
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {cast.map((member) => (
            <Link
              key={member.id}
              to={`/people/${member.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="aspect-3/4 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                {member.profileUrl ? (
                  <img
                    src={member.profileUrl}
                    alt={member.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400 dark:text-slate-500">
                    <User className="h-10 w-10" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="space-y-0.5 p-3">
                <p className="line-clamp-1 text-sm font-semibold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {member.name}
                </p>
                <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                  {member.character}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
