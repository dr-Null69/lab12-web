import { Calendar, Eye, Film, Pencil, ShieldAlert, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { MovieReview } from '@/features/reviews/model/review.types'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'

export interface ReviewCardProps {
  review: MovieReview
  showMovieInfo?: boolean
  onEdit: (review: MovieReview) => void
  onDelete: (review: MovieReview) => void
  isDeleting?: boolean
}

export function ReviewCard({
  review,
  showMovieInfo = false,
  onEdit,
  onDelete,
  isDeleting = false,
}: ReviewCardProps) {
  const [isSpoilerRevealed, setIsSpoilerRevealed] = useState(false)
  const isContentHidden = review.hasSpoilers && !isSpoilerRevealed

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row dark:border-slate-800 dark:bg-slate-900">
      {showMovieInfo ? (
        <Link
          to={`/movies/${review.movieId}`}
          className="aspect-2/3 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"
        >
          {review.moviePosterUrl ? (
            <img
              src={review.moviePosterUrl}
              alt={review.movieTitle}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Film className="h-7 w-7" aria-hidden="true" />
            </div>
          )}
        </Link>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div className="space-y-3">
          {showMovieInfo ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Link
                to={`/movies/${review.movieId}`}
                className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {review.movieTitle}
              </Link>
              {review.movieReleaseYear ? (
                <span>({review.movieReleaseYear})</span>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {review.title}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Переглянуто: {review.watchedAt}
                </span>
                {review.hasSpoilers ? (
                  <Badge variant="amber">Зі спойлерами</Badge>
                ) : null}
              </div>
            </div>

            <Badge
              variant={
                review.rating >= 8
                  ? 'emerald'
                  : review.rating >= 5
                    ? 'amber'
                    : 'rose'
              }
              className="px-3 py-1 text-sm font-bold"
            >
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{review.rating} / 10</span>
            </Badge>
          </div>

          {isContentHidden ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Увага: відгук містить спойлери</span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsSpoilerRevealed(true)}
                leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Показати відгук
              </Button>
            </div>
          ) : (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {review.comment}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <Button
            variant="secondary"
            size="sm"
            disabled={isDeleting}
            onClick={() => onEdit(review)}
            leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Редагувати
          </Button>
          <Button
            variant="ghost"
            size="sm"
            isLoading={isDeleting}
            onClick={() => onDelete(review)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Видалити
          </Button>
        </div>
      </div>
    </article>
  )
}
