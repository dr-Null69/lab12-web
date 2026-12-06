import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import type { CatalogFilters } from '@/features/movies/model/movie.types'
import { movieKeys } from './queryKeys'

export function useMoviesCatalog(filters: CatalogFilters) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: movieKeys.catalog(filters),
    queryFn: ({ signal }) => tmdbMovieRepository.getCatalogMovies(filters, signal),
    placeholderData: keepPreviousData,
  })

  const totalPages = query.data?.totalPages ?? 0
  const { query: searchText, genreId, year, sort, page } = filters

  useEffect(() => {
    if (totalPages === 0 || page >= totalPages) return

    const nextFilters: CatalogFilters = {
      query: searchText,
      genreId,
      year,
      sort,
      page: page + 1,
    }

    void queryClient.prefetchQuery({
      queryKey: movieKeys.catalog(nextFilters),
      queryFn: ({ signal }) =>
        tmdbMovieRepository.getCatalogMovies(nextFilters, signal),
    })
  }, [queryClient, searchText, genreId, year, sort, page, totalPages])

  return query
}
