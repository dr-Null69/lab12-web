import { useQuery } from '@tanstack/react-query'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import { movieKeys } from './queryKeys'

export function useTrendingMovies() {
  return useQuery({
    queryKey: movieKeys.trending(),
    queryFn: ({ signal }) => tmdbMovieRepository.getTrendingMovies(signal),
  })
}
