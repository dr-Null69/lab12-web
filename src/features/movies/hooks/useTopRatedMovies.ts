import { useQuery } from '@tanstack/react-query'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import { movieKeys } from './queryKeys'

export function useTopRatedMovies() {
  return useQuery({
    queryKey: movieKeys.topRated(),
    queryFn: ({ signal }) => tmdbMovieRepository.getTopRatedMovies(signal),
  })
}
