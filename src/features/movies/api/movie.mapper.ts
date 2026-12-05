import type {
  CastMember,
  Genre,
  Movie,
  MovieDetails,
  PaginatedResult,
} from '@/features/movies/model/movie.types'
import { env } from '@/shared/api/env'
import type {
  TmdbCastDto,
  TmdbGenreDto,
  TmdbMovieDetailsDto,
  TmdbMovieDto,
  TmdbPaginatedResponseDto,
} from './tmdb.dto'

const TMDB_MAX_PAGE = 500

export function buildTmdbImageUrl(
  path: string | null,
  size: 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500',
): string | null {
  if (!path) return null
  return `${env.tmdbImageBaseUrl}/${size}${path}`
}

function extractReleaseYear(releaseDate: string): number | null {
  if (!releaseDate) return null
  const year = Number.parseInt(releaseDate.slice(0, 4), 10)
  return Number.isNaN(year) ? null : year
}

export function mapGenreDto(dto: TmdbGenreDto): Genre {
  return {
    id: dto.id,
    name: dto.name,
  }
}

export function mapMovieDto(dto: TmdbMovieDto): Movie {
  return {
    id: dto.id,
    title: dto.title,
    originalTitle: dto.original_title,
    overview: dto.overview,
    posterUrl: buildTmdbImageUrl(dto.poster_path, 'w500'),
    backdropUrl: buildTmdbImageUrl(dto.backdrop_path, 'w1280'),
    releaseDate: dto.release_date,
    releaseYear: extractReleaseYear(dto.release_date),
    rating: Number(dto.vote_average.toFixed(1)),
    voteCount: dto.vote_count,
    popularity: dto.popularity,
    genreIds: dto.genre_ids ?? [],
  }
}

export function mapMovieDetailsDto(dto: TmdbMovieDetailsDto): MovieDetails {
  const genres = dto.genres.map(mapGenreDto)

  return {
    id: dto.id,
    title: dto.title,
    originalTitle: dto.original_title,
    overview: dto.overview,
    posterUrl: buildTmdbImageUrl(dto.poster_path, 'w500'),
    backdropUrl: buildTmdbImageUrl(dto.backdrop_path, 'w1280'),
    releaseDate: dto.release_date,
    releaseYear: extractReleaseYear(dto.release_date),
    rating: Number(dto.vote_average.toFixed(1)),
    voteCount: dto.vote_count,
    popularity: dto.popularity,
    genreIds: genres.map((genre) => genre.id),
    tagline: dto.tagline ?? '',
    runtime: dto.runtime,
    status: dto.status,
    budget: dto.budget,
    revenue: dto.revenue,
    genres,
    homepage: dto.homepage,
  }
}

export function mapCastDto(dto: TmdbCastDto): CastMember {
  return {
    id: dto.id,
    name: dto.name,
    character: dto.character || 'Актор',
    profileUrl: buildTmdbImageUrl(dto.profile_path, 'w185'),
    order: dto.order,
  }
}

export function mapPaginatedMovies(
  dto: TmdbPaginatedResponseDto<TmdbMovieDto>,
): PaginatedResult<Movie> {
  return {
    items: dto.results.map(mapMovieDto),
    page: dto.page,
    totalPages: Math.min(dto.total_pages, TMDB_MAX_PAGE),
    totalResults: dto.total_results,
  }
}
