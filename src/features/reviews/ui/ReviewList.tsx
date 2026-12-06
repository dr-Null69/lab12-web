import { Award, MessageSquarePlus, MessageSquareQuote, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { Movie } from '@/features/movies/model/movie.types'
import {
  useDeleteReviewMutation,
  useUpsertReviewMutation,
} from '@/features/reviews/hooks/useReviewMutations'
import {
  useAllReviews,
  useMovieReview,
} from '@/features/reviews/hooks/useReviews'
import type { ReviewFormValues } from '@/features/reviews/model/review.schema'
import type {
  MovieReview,
  UpsertMovieReviewInput,
} from '@/features/reviews/model/review.types'
import { getErrorMessage } from '@/shared/api/apiError'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Modal } from '@/shared/ui/Modal'
import { Skeleton } from '@/shared/ui/Skeleton'
import { MovieReviewForm } from './MovieReviewForm'
import { ReviewCard } from './ReviewCard'

function toFormValues(review: MovieReview): ReviewFormValues {
  return {
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    watchedAt: review.watchedAt,
    hasSpoilers: review.hasSpoilers,
  }
}

export interface MovieReviewSectionProps {
  movie: Pick<Movie, 'id' | 'title' | 'posterUrl' | 'releaseYear'>
}

export function MovieReviewSection({ movie }: MovieReviewSectionProps) {
  const reviewQuery = useMovieReview(movie.id)
  const upsertMutation = useUpsertReviewMutation()
  const deleteMutation = useDeleteReviewMutation()

  const [isFormVisible, setIsFormVisible] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [lastSubmittedInput, setLastSubmittedInput] =
    useState<UpsertMovieReviewInput | null>(null)

  const submitReview = (values: ReviewFormValues, closeModalOnSuccess: boolean) => {
    const input: UpsertMovieReviewInput = {
      movieId: movie.id,
      movieTitle: movie.title,
      moviePosterUrl: movie.posterUrl,
      movieReleaseYear: movie.releaseYear,
      ...values,
    }
    setLastSubmittedInput(input)
    upsertMutation.mutate(input, {
      onSuccess() {
        setIsFormVisible(false)
        if (closeModalOnSuccess) {
          setIsEditModalOpen(false)
        }
      },
    })
  }

  const handleRetrySubmit = (closeModalOnSuccess: boolean) => {
    if (!lastSubmittedInput) return
    upsertMutation.mutate(lastSubmittedInput, {
      onSuccess() {
        setIsFormVisible(false)
        if (closeModalOnSuccess) {
          setIsEditModalOpen(false)
        }
      },
    })
  }

  const handleConfirmDelete = () => {
    const review = reviewQuery.data
    if (!review) return
    deleteMutation.mutate(
      { reviewId: review.id, movieId: review.movieId },
      {
        onSuccess() {
          setIsDeleteModalOpen(false)
        },
      },
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareQuote
            className="h-5 w-5 text-indigo-500"
            aria-hidden="true"
          />
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Ваша оцінка та відгук
          </h2>
        </div>

        {!reviewQuery.data && !isFormVisible && !reviewQuery.isPending ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              upsertMutation.reset()
              setIsFormVisible(true)
            }}
            leftIcon={<MessageSquarePlus className="h-4 w-4" aria-hidden="true" />}
          >
            Оцінити фільм
          </Button>
        ) : null}
      </div>

      {reviewQuery.isPending ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : reviewQuery.isError ? (
        <ErrorState
          message={getErrorMessage(reviewQuery.error)}
          onRetry={() => void reviewQuery.refetch()}
          isRetrying={reviewQuery.isFetching}
        />
      ) : reviewQuery.data ? (
        <ReviewCard
          review={reviewQuery.data}
          onEdit={() => {
            upsertMutation.reset()
            setIsEditModalOpen(true)
          }}
          onDelete={() => {
            deleteMutation.reset()
            setIsDeleteModalOpen(true)
          }}
          isDeleting={deleteMutation.isPending}
        />
      ) : isFormVisible ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <MovieReviewForm
            isPending={upsertMutation.isPending}
            errorMessage={
              upsertMutation.isError
                ? getErrorMessage(upsertMutation.error)
                : null
            }
            onSubmit={(values) => submitReview(values, false)}
            onRetry={() => handleRetrySubmit(false)}
            onCancel={() => {
              upsertMutation.reset()
              setIsFormVisible(false)
            }}
          />
        </div>
      ) : (
        <EmptyState
          title="Ви ще не оцінювали цей фільм"
          description="Додайте особисту оцінку від 1 до 10 та поділіться враженнями після перегляду."
          icon={<Star className="h-6 w-6" aria-hidden="true" />}
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                upsertMutation.reset()
                setIsFormVisible(true)
              }}
            >
              Оцінити фільм
            </Button>
          }
        />
      )}

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          if (!upsertMutation.isPending) {
            setIsEditModalOpen(false)
          }
        }}
        title={`Редагувати відгук: ${movie.title}`}
      >
        {reviewQuery.data ? (
          <MovieReviewForm
            key={reviewQuery.data.updatedAt}
            initialValues={toFormValues(reviewQuery.data)}
            submitLabel="Зберегти зміни"
            isPending={upsertMutation.isPending}
            errorMessage={
              upsertMutation.isError
                ? getErrorMessage(upsertMutation.error)
                : null
            }
            onSubmit={(values) => submitReview(values, true)}
            onRetry={() => handleRetrySubmit(true)}
            onCancel={() => setIsEditModalOpen(false)}
          />
        ) : null}
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setIsDeleteModalOpen(false)
          }
        }}
        title="Видалити відгук?"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ви впевнені, що хочете видалити свій відгук на фільм{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              «{movie.title}»
            </span>
            ?
          </p>

          {deleteMutation.isError ? (
            <ErrorState
              title="Не вдалося видалити відгук"
              message={getErrorMessage(deleteMutation.error)}
              onRetry={handleConfirmDelete}
              isRetrying={deleteMutation.isPending}
            />
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              disabled={deleteMutation.isPending}
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Скасувати
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              Видалити
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}

export function UserReviewsPanel() {
  const reviewsQuery = useAllReviews()
  const upsertMutation = useUpsertReviewMutation()
  const deleteMutation = useDeleteReviewMutation()

  const [editingReview, setEditingReview] = useState<MovieReview | null>(null)
  const [deletingReview, setDeletingReview] = useState<MovieReview | null>(null)
  const [lastSubmittedInput, setLastSubmittedInput] =
    useState<UpsertMovieReviewInput | null>(null)

  const handleUpdateReview = (values: ReviewFormValues) => {
    if (!editingReview) return
    const input: UpsertMovieReviewInput = {
      movieId: editingReview.movieId,
      movieTitle: editingReview.movieTitle,
      moviePosterUrl: editingReview.moviePosterUrl,
      movieReleaseYear: editingReview.movieReleaseYear,
      ...values,
    }
    setLastSubmittedInput(input)
    upsertMutation.mutate(input, {
      onSuccess() {
        setEditingReview(null)
      },
    })
  }

  const handleRetryUpdate = () => {
    if (!lastSubmittedInput) return
    upsertMutation.mutate(lastSubmittedInput, {
      onSuccess() {
        setEditingReview(null)
      },
    })
  }

  const handleConfirmDelete = () => {
    if (!deletingReview) return
    deleteMutation.mutate(
      { reviewId: deletingReview.id, movieId: deletingReview.movieId },
      {
        onSuccess() {
          setDeletingReview(null)
        },
      },
    )
  }

  if (reviewsQuery.isPending) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <Skeleton className="aspect-2/3 w-24 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (reviewsQuery.isError) {
    return (
      <ErrorState
        title="Не вдалося завантажити ваші відгуки"
        message={getErrorMessage(reviewsQuery.error)}
        onRetry={() => void reviewsQuery.refetch()}
        isRetrying={reviewsQuery.isFetching}
      />
    )
  }

  const reviews = reviewsQuery.data

  if (reviews.length === 0) {
    return (
      <EmptyState
        title="Ще немає власних оцінок"
        description="Оцінки та відгуки, які ви залишаєте на сторінках фільмів, відображатимуться у цьому розділі."
        icon={<MessageSquareQuote className="h-6 w-6" aria-hidden="true" />}
        action={
          <Link
            to="/movies"
            className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Знайти фільм для оцінки
          </Link>
        }
      />
    )
  }

  const averageRating =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Оцінено фільмів
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {reviews.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Середня власна оцінка
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {averageRating.toFixed(1)} / 10
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            showMovieInfo
            onEdit={(selected) => {
              upsertMutation.reset()
              setEditingReview(selected)
            }}
            onDelete={(selected) => {
              deleteMutation.reset()
              setDeletingReview(selected)
            }}
            isDeleting={
              deleteMutation.isPending &&
              deleteMutation.variables?.reviewId === review.id
            }
          />
        ))}
      </div>

      <Modal
        isOpen={Boolean(editingReview)}
        onClose={() => {
          if (!upsertMutation.isPending) {
            setEditingReview(null)
          }
        }}
        title={
          editingReview
            ? `Редагувати відгук: ${editingReview.movieTitle}`
            : 'Редагувати відгук'
        }
      >
        {editingReview ? (
          <MovieReviewForm
            key={editingReview.id}
            initialValues={toFormValues(editingReview)}
            submitLabel="Зберегти зміни"
            isPending={upsertMutation.isPending}
            errorMessage={
              upsertMutation.isError
                ? getErrorMessage(upsertMutation.error)
                : null
            }
            onSubmit={handleUpdateReview}
            onRetry={handleRetryUpdate}
            onCancel={() => setEditingReview(null)}
          />
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(deletingReview)}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setDeletingReview(null)
          }
        }}
        title="Видалити відгук?"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ви впевнені, що хочете видалити відгук на фільм{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              «{deletingReview?.movieTitle}»
            </span>
            ?
          </p>

          {deleteMutation.isError ? (
            <ErrorState
              title="Не вдалося видалити відгук"
              message={getErrorMessage(deleteMutation.error)}
              onRetry={handleConfirmDelete}
              isRetrying={deleteMutation.isPending}
            />
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              disabled={deleteMutation.isPending}
              onClick={() => setDeletingReview(null)}
            >
              Скасувати
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              Видалити
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
