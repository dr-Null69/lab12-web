import { useQuery } from '@tanstack/react-query'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import { movieKeys } from './queryKeys'

export function useGenres() {
  return useQuery({
    queryKey: movieKeys.genres(),
    queryFn: ({ signal }) => tmdbMovieRepository.getGenres(signal),
    staleTime: 1000 * 60 * 60,
  })
}
