import { useQuery } from '@tanstack/react-query'
import { localReviewRepository } from '@/features/reviews/api/review.repository'

export const reviewKeys = {
  all: ['reviews'] as const,
  list: () => [...reviewKeys.all, 'list'] as const,
  byMovie: (movieId: number) => [...reviewKeys.all, 'movie', movieId] as const,
}

export function useAllReviews() {
  return useQuery({
    queryKey: reviewKeys.list(),
    queryFn: ({ signal }) => localReviewRepository.getAll(signal),
  })
}

export function useMovieReview(movieId: number | null) {
  return useQuery({
    queryKey: reviewKeys.byMovie(movieId ?? 0),
    queryFn: ({ signal }) =>
      localReviewRepository.getByMovieId(movieId!, signal),
    enabled: movieId !== null && movieId > 0,
  })
}
