import type { CatalogFilters } from '@/features/movies/model/movie.types'

export const movieKeys = {
  all: ['movies'] as const,
  catalog: (filters: CatalogFilters) =>
    [...movieKeys.all, 'catalog', filters] as const,
  trending: () => [...movieKeys.all, 'trending'] as const,
  topRated: () => [...movieKeys.all, 'top-rated'] as const,
  genres: () => [...movieKeys.all, 'genres'] as const,
  detail: (movieId: number) => [...movieKeys.all, 'detail', movieId] as const,
  credits: (movieId: number) =>
    [...movieKeys.all, 'credits', movieId] as const,
  recommendations: (movieId: number) =>
    [...movieKeys.all, 'recommendations', movieId] as const,
}
