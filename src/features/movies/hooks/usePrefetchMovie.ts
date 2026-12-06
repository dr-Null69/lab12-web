import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import { movieKeys } from './queryKeys'

export function usePrefetchMovie() {
  const queryClient = useQueryClient()

  return useCallback(
    (movieId: number) => {
      void queryClient.prefetchQuery({
        queryKey: movieKeys.detail(movieId),
        queryFn: ({ signal }) => tmdbMovieRepository.getMovieById(movieId, signal),
        staleTime: 1000 * 60 * 5,
      })
    },
    [queryClient],
  )
}
