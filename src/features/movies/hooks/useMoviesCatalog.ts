import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import type { CatalogFilters } from '@/features/movies/model/movie.types'
import { movieKeys } from './queryKeys'

export function useMoviesCatalog(filters: CatalogFilters) {
  return useQuery({
    queryKey: movieKeys.catalog(filters),
    queryFn: ({ signal }) => tmdbMovieRepository.getCatalogMovies(filters, signal),
    placeholderData: keepPreviousData,
  })
}
