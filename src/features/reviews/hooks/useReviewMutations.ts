import { useMutation, useQueryClient } from '@tanstack/react-query'
import { localReviewRepository } from '@/features/reviews/api/review.repository'
import type {
  MovieReview,
  UpsertMovieReviewInput,
} from '@/features/reviews/model/review.types'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import { getErrorMessage } from '@/shared/api/apiError'
import { useToastStore } from '@/shared/store/useToastStore'
import { reviewKeys } from './useReviews'

interface UpsertContext {
  previousList: MovieReview[] | undefined
  previousMovieReview: MovieReview | null | undefined
  movieId: number
}

interface DeleteReviewInput {
  reviewId: string
  movieId: number
}

interface DeleteContext {
  previousList: MovieReview[] | undefined
  previousMovieReview: MovieReview | null | undefined
  movieId: number
}

export function useUpsertReviewMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.showToast)

  return useMutation({
    mutationFn: (input: UpsertMovieReviewInput) =>
      localReviewRepository.upsert(input),

    async onMutate(input): Promise<UpsertContext> {
      await queryClient.cancelQueries({ queryKey: reviewKeys.all })

      const previousList = queryClient.getQueryData<MovieReview[]>(
        reviewKeys.list(),
      )
      const previousMovieReview = queryClient.getQueryData<MovieReview | null>(
        reviewKeys.byMovie(input.movieId),
      )

      const now = new Date().toISOString()
      const optimisticReview: MovieReview = {
        id: previousMovieReview?.id ?? `optimistic-${input.movieId}`,
        movieId: input.movieId,
        movieTitle: input.movieTitle,
        moviePosterUrl: input.moviePosterUrl,
        movieReleaseYear: input.movieReleaseYear,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        watchedAt: input.watchedAt,
        hasSpoilers: input.hasSpoilers,
        createdAt: previousMovieReview?.createdAt ?? now,
        updatedAt: now,
      }

      queryClient.setQueryData<MovieReview | null>(
        reviewKeys.byMovie(input.movieId),
        optimisticReview,
      )
      queryClient.setQueryData<MovieReview[]>(reviewKeys.list(), (current) => {
        const filtered = (current ?? []).filter(
          (review) => review.movieId !== input.movieId,
        )
        return [optimisticReview, ...filtered]
      })

      return {
        previousList,
        previousMovieReview,
        movieId: input.movieId,
      }
    },

    onError(error, _input, context) {
      if (context) {
        queryClient.setQueryData(reviewKeys.list(), context.previousList)
        queryClient.setQueryData(
          reviewKeys.byMovie(context.movieId),
          context.previousMovieReview,
        )
      }
      showToast(getErrorMessage(error), 'error')
    },

    onSuccess(_data, input) {
      const watchlistStore = useWatchlistStore.getState()
      const savedItem = watchlistStore.items.find(
        (item) => item.id === input.movieId,
      )
      if (savedItem && savedItem.status === 'planned') {
        watchlistStore.setWatchStatus(input.movieId, 'watched')
      }
      showToast('Оцінку та відгук збережено', 'success')
    },

    onSettled() {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
  })
}

export function useDeleteReviewMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.showToast)

  return useMutation({
    mutationFn: ({ reviewId }: DeleteReviewInput) =>
      localReviewRepository.remove(reviewId),

    async onMutate({ reviewId, movieId }): Promise<DeleteContext> {
      await queryClient.cancelQueries({ queryKey: reviewKeys.all })

      const previousList = queryClient.getQueryData<MovieReview[]>(
        reviewKeys.list(),
      )
      const previousMovieReview = queryClient.getQueryData<MovieReview | null>(
        reviewKeys.byMovie(movieId),
      )

      queryClient.setQueryData<MovieReview | null>(
        reviewKeys.byMovie(movieId),
        null,
      )
      queryClient.setQueryData<MovieReview[]>(reviewKeys.list(), (current) =>
        (current ?? []).filter((review) => review.id !== reviewId),
      )

      return {
        previousList,
        previousMovieReview,
        movieId,
      }
    },

    onError(error, _input, context) {
      if (context) {
        queryClient.setQueryData(reviewKeys.list(), context.previousList)
        queryClient.setQueryData(
          reviewKeys.byMovie(context.movieId),
          context.previousMovieReview,
        )
      }
      showToast(getErrorMessage(error), 'error')
    },

    onSuccess() {
      showToast('Відгук видалено', 'info')
    },

    onSettled() {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all })
    },
  })
}
