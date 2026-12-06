import { useQuery } from '@tanstack/react-query'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import { movieKeys } from './queryKeys'

export function useMovieDetails(movieId: number | null) {
  return useQuery({
    queryKey: movieKeys.detail(movieId ?? 0),
    queryFn: ({ signal }) => tmdbMovieRepository.getMovieById(movieId!, signal),
    enabled: movieId !== null && movieId > 0,
  })
}

export function useMovieCredits(
  movieId: number | null,
  isMovieLoaded = true,
) {
  return useQuery({
    queryKey: movieKeys.credits(movieId ?? 0),
    queryFn: ({ signal }) =>
      tmdbMovieRepository.getMovieCredits(movieId!, signal),
    enabled: movieId !== null && movieId > 0 && isMovieLoaded,
  })
}

export function useMovieRecommendations(
  movieId: number | null,
  isMovieLoaded = true,
) {
  return useQuery({
    queryKey: movieKeys.recommendations(movieId ?? 0),
    queryFn: ({ signal }) =>
      tmdbMovieRepository.getMovieRecommendations(movieId!, signal),
    enabled: movieId !== null && movieId > 0 && isMovieLoaded,
  })
}
