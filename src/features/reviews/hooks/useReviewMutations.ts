import { useMutation, useQueryClient } from '@tanstack/react-query'
import { localReviewRepository } from '@/features/reviews/api/review.repository'
import type { UpsertMovieReviewInput } from '@/features/reviews/model/review.types'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import { getErrorMessage } from '@/shared/api/apiError'
import { useToastStore } from '@/shared/store/useToastStore'
import { reviewKeys } from './useReviews'

export function useUpsertReviewMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.showToast)

  return useMutation({
    mutationFn: (input: UpsertMovieReviewInput) =>
      localReviewRepository.upsert(input),

    async onSuccess(_data, input) {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all })

      const watchlistStore = useWatchlistStore.getState()
      const savedItem = watchlistStore.items.find(
        (item) => item.id === input.movieId,
      )
      if (savedItem && savedItem.status === 'planned') {
        watchlistStore.setWatchStatus(input.movieId, 'watched')
      }
      showToast('Оцінку та відгук збережено', 'success')
    },

    onError(error) {
      showToast(getErrorMessage(error), 'error')
    },
  })
}

export function useDeleteReviewMutation() {
  const queryClient = useQueryClient()
  const showToast = useToastStore((state) => state.showToast)

  return useMutation({
    mutationFn: (reviewId: string) => localReviewRepository.remove(reviewId),

    async onSuccess() {
      await queryClient.invalidateQueries({ queryKey: reviewKeys.all })
      showToast('Відгук видалено', 'info')
    },

    onError(error) {
      showToast(getErrorMessage(error), 'error')
    },
  })
}
