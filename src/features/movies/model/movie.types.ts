export type MovieSortOption =
  | 'popularity.desc'
  | 'vote_average.desc'
  | 'primary_release_date.desc'
  | 'title.asc'

export interface Genre {
  id: number
  name: string
}

export interface Movie {
  id: number
  title: string
  originalTitle: string
  overview: string
  posterUrl: string | null
  backdropUrl: string | null
  releaseDate: string
  releaseYear: number | null
  rating: number
  voteCount: number
  popularity: number
  genreIds: number[]
}

export interface MovieDetails extends Movie {
  tagline: string
  runtime: number | null
  status: string
  budget: number
  revenue: number
  genres: Genre[]
  homepage: string | null
}

export interface CastMember {
  id: number
  name: string
  character: string
  profileUrl: string | null
  order: number
}

export interface PaginatedResult<T> {
  items: T[]
  page: number
  totalPages: number
  totalResults: number
}

export interface CatalogFilters {
  query: string
  genreId: number | null
  year: number | null
  sort: MovieSortOption
  page: number
}
