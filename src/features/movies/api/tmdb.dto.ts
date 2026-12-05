export interface TmdbGenreDto {
  id: number
  name: string
}

export interface TmdbGenresResponseDto {
  genres: TmdbGenreDto[]
}

export interface TmdbMovieDto {
  id: number
  title: string
  original_title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  popularity: number
  genre_ids?: number[]
}

export interface TmdbMovieDetailsDto extends Omit<TmdbMovieDto, 'genre_ids'> {
  tagline: string | null
  runtime: number | null
  status: string
  budget: number
  revenue: number
  genres: TmdbGenreDto[]
  homepage: string | null
}

export interface TmdbCastDto {
  id: number
  name: string
  character: string
  profile_path: string | null
  order: number
}

export interface TmdbCreditsResponseDto {
  id: number
  cast: TmdbCastDto[]
}

export interface TmdbPaginatedResponseDto<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}
