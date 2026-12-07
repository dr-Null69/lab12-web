import { describe, expect, it } from 'vitest'
import {
  mapMovieDto,
  mapPaginatedMovies,
} from '@/features/movies/api/movie.mapper'
import type { TmdbMovieDto } from '@/features/movies/api/tmdb.dto'
import {
  DEFAULT_CATALOG_FILTERS,
  buildCatalogSearchParams,
  parseCatalogSearchParams,
} from '@/features/movies/model/catalogFilters'

describe('movie.mapper', () => {
  it('maps TMDB movie DTO to clean domain Movie model', () => {
    const dto: TmdbMovieDto = {
      id: 693134,
      title: 'Дюна: Частина друга',
      original_title: 'Dune: Part Two',
      overview: 'Продовження історії Пола Атріда.',
      poster_path: '/poster.jpg',
      backdrop_path: '/backdrop.jpg',
      release_date: '2024-02-27',
      vote_average: 8.36,
      vote_count: 5400,
      popularity: 920.5,
      genre_ids: [878, 12],
    }

    const movie = mapMovieDto(dto)

    expect(movie).toEqual({
      id: 693134,
      title: 'Дюна: Частина друга',
      originalTitle: 'Dune: Part Two',
      overview: 'Продовження історії Пола Атріда.',
      posterUrl: 'https://image.tmdb.org/t/p/w500/poster.jpg',
      backdropUrl: 'https://image.tmdb.org/t/p/w1280/backdrop.jpg',
      releaseDate: '2024-02-27',
      releaseYear: 2024,
      rating: 8.4,
      voteCount: 5400,
      popularity: 920.5,
      genreIds: [878, 12],
    })
  })

  it('handles missing image paths, release date, and genre_ids safely', () => {
    const dto: TmdbMovieDto = {
      id: 1,
      title: 'Unknown Movie',
      original_title: 'Unknown Movie',
      overview: '',
      poster_path: null,
      backdrop_path: null,
      release_date: '',
      vote_average: 0,
      vote_count: 0,
      popularity: 1,
    }

    const movie = mapMovieDto(dto)

    expect(movie.posterUrl).toBeNull()
    expect(movie.backdropUrl).toBeNull()
    expect(movie.releaseYear).toBeNull()
    expect(movie.genreIds).toEqual([])
  })

  it('clamps paginated totalPages to TMDB max limit of 500', () => {
    const result = mapPaginatedMovies({
      page: 2,
      results: [],
      total_pages: 1200,
      total_results: 24000,
    })

    expect(result.page).toBe(2)
    expect(result.totalPages).toBe(500)
    expect(result.totalResults).toBe(24000)
  })
})

describe('catalogFilters URL helpers', () => {
  it('parses valid query params and falls back safely on invalid values', () => {
    const valid = parseCatalogSearchParams(
      new URLSearchParams(
        'q=dune&genre=878&year=2024&sort=vote_average.desc&page=3',
      ),
    )

    expect(valid).toEqual({
      query: 'dune',
      genreId: 878,
      year: 2024,
      sort: 'vote_average.desc',
      page: 3,
    })

    const invalid = parseCatalogSearchParams(
      new URLSearchParams('genre=abc&year=1800&sort=invalid&page=0'),
    )

    expect(invalid).toEqual(DEFAULT_CATALOG_FILTERS)
  })

  it('omits default values when building URLSearchParams', () => {
    const defaultParams = buildCatalogSearchParams(DEFAULT_CATALOG_FILTERS)
    expect(defaultParams.toString()).toBe('')

    const customParams = buildCatalogSearchParams({
      query: '  matrix ',
      genreId: 28,
      year: 1999,
      sort: 'title.asc',
      page: 4,
    })

    expect(customParams.get('q')).toBe('matrix')
    expect(customParams.get('genre')).toBe('28')
    expect(customParams.get('year')).toBe('1999')
    expect(customParams.get('sort')).toBe('title.asc')
    expect(customParams.get('page')).toBe('4')
  })
})
