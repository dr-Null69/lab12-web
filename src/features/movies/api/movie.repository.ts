import type {
  CastMember,
  CatalogFilters,
  Genre,
  Movie,
  MovieDetails,
  MovieSortOption,
  PaginatedResult,
} from '@/features/movies/model/movie.types'
import { httpClient } from '@/shared/api/httpClient'
import {
  mapCastDto,
  mapGenreDto,
  mapMovieDetailsDto,
  mapMovieDto,
  mapPaginatedMovies,
} from './movie.mapper'
import type {
  TmdbCreditsResponseDto,
  TmdbGenresResponseDto,
  TmdbMovieDetailsDto,
  TmdbMovieDto,
  TmdbPaginatedResponseDto,
} from './tmdb.dto'

export interface MovieRepository {
  getCatalogMovies: (
    filters: CatalogFilters,
    signal?: AbortSignal,
  ) => Promise<PaginatedResult<Movie>>
  getTrendingMovies: (signal?: AbortSignal) => Promise<Movie[]>
  getTopRatedMovies: (signal?: AbortSignal) => Promise<Movie[]>
  getGenres: (signal?: AbortSignal) => Promise<Genre[]>
  getMovieById: (movieId: number, signal?: AbortSignal) => Promise<MovieDetails>
  getMovieCredits: (movieId: number, signal?: AbortSignal) => Promise<CastMember[]>
  getMovieRecommendations: (
    movieId: number,
    signal?: AbortSignal,
  ) => Promise<Movie[]>
}

const DEFAULT_LANGUAGE = 'uk-UA'

function sortMovies(movies: Movie[], sort: MovieSortOption): Movie[] {
  const copy = [...movies]

  switch (sort) {
    case 'vote_average.desc':
      return copy.sort((a, b) => b.rating - a.rating)
    case 'primary_release_date.desc':
      return copy.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
    case 'title.asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'uk'))
    case 'popularity.desc':
    default:
      return copy.sort((a, b) => b.popularity - a.popularity)
  }
}

export const tmdbMovieRepository: MovieRepository = {
  async getCatalogMovies(filters, signal) {
    const trimmedQuery = filters.query.trim()

    if (trimmedQuery) {
      const dto = await httpClient.get<TmdbPaginatedResponseDto<TmdbMovieDto>>(
        '/search/movie',
        {
          signal,
          params: {
            query: trimmedQuery,
            page: filters.page,
            primary_release_year: filters.year ?? undefined,
            language: DEFAULT_LANGUAGE,
            include_adult: false,
          },
        },
      )

      const mapped = mapPaginatedMovies(dto)
      // TMDB /search/movie does not support with_genres or sort_by on the server
      const filteredByGenre = filters.genreId
        ? mapped.items.filter((movie) =>
            movie.genreIds.includes(filters.genreId!),
          )
        : mapped.items

      return {
        ...mapped,
        items: sortMovies(filteredByGenre, filters.sort),
      }
    }

    const dto = await httpClient.get<TmdbPaginatedResponseDto<TmdbMovieDto>>(
      '/discover/movie',
      {
        signal,
        params: {
          page: filters.page,
          sort_by: filters.sort,
          with_genres: filters.genreId ?? undefined,
          primary_release_year: filters.year ?? undefined,
          'vote_count.gte':
            filters.sort === 'vote_average.desc' ? 200 : undefined,
          language: DEFAULT_LANGUAGE,
          include_adult: false,
        },
      },
    )

    return mapPaginatedMovies(dto)
  },

  async getTrendingMovies(signal) {
    const dto = await httpClient.get<TmdbPaginatedResponseDto<TmdbMovieDto>>(
      '/trending/movie/week',
      {
        signal,
        params: { language: DEFAULT_LANGUAGE },
      },
    )
    return dto.results.map(mapMovieDto)
  },

  async getTopRatedMovies(signal) {
    const dto = await httpClient.get<TmdbPaginatedResponseDto<TmdbMovieDto>>(
      '/movie/top_rated',
      {
        signal,
        params: { language: DEFAULT_LANGUAGE, page: 1 },
      },
    )
    return dto.results.map(mapMovieDto)
  },

  async getGenres(signal) {
    const dto = await httpClient.get<TmdbGenresResponseDto>(
      '/genre/movie/list',
      {
        signal,
        params: { language: DEFAULT_LANGUAGE },
      },
    )
    return dto.genres.map(mapGenreDto)
  },

  async getMovieById(movieId, signal) {
    const dto = await httpClient.get<TmdbMovieDetailsDto>(`/movie/${movieId}`, {
      signal,
      params: { language: DEFAULT_LANGUAGE },
    })
    return mapMovieDetailsDto(dto)
  },

  async getMovieCredits(movieId, signal) {
    const dto = await httpClient.get<TmdbCreditsResponseDto>(
      `/movie/${movieId}/credits`,
      {
        signal,
        params: { language: DEFAULT_LANGUAGE },
      },
    )
    return dto.cast
      .map(mapCastDto)
      .sort((a, b) => a.order - b.order)
      .slice(0, 16)
  },

  async getMovieRecommendations(movieId, signal) {
    const dto = await httpClient.get<TmdbPaginatedResponseDto<TmdbMovieDto>>(
      `/movie/${movieId}/recommendations`,
      {
        signal,
        params: { language: DEFAULT_LANGUAGE, page: 1 },
      },
    )
    return dto.results.slice(0, 12).map(mapMovieDto)
  },
}
