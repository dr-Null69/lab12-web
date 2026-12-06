import type { CatalogFilters, MovieSortOption } from './movie.types'

export const DEFAULT_CATALOG_FILTERS: CatalogFilters = {
  query: '',
  genreId: null,
  year: null,
  sort: 'popularity.desc',
  page: 1,
}

export const MOVIE_SORT_OPTIONS: ReadonlyArray<{
  value: MovieSortOption
  label: string
}> = [
  { value: 'popularity.desc', label: 'За популярністю' },
  { value: 'vote_average.desc', label: 'Найвищий рейтинг' },
  { value: 'primary_release_date.desc', label: 'Найновіші' },
  { value: 'title.asc', label: 'За назвою (A–Z)' },
]

const VALID_SORT_VALUES = new Set<MovieSortOption>(
  MOVIE_SORT_OPTIONS.map((option) => option.value),
)

const TMDB_MAX_PAGE = 500
const MIN_YEAR = 1900
const MAX_YEAR = 2100

function parsePositiveInt(raw: string | null): number | null {
  if (!raw || !/^\d+$/.test(raw.trim())) return null
  const value = Number.parseInt(raw.trim(), 10)
  return Number.isFinite(value) && value > 0 ? value : null
}

export function parseCatalogSearchParams(
  searchParams: URLSearchParams,
): CatalogFilters {
  const query = searchParams.get('q')?.trim() ?? ''
  const genreId = parsePositiveInt(searchParams.get('genre'))

  const parsedYear = parsePositiveInt(searchParams.get('year'))
  const year =
    parsedYear !== null && parsedYear >= MIN_YEAR && parsedYear <= MAX_YEAR
      ? parsedYear
      : null

  const rawSort = searchParams.get('sort') as MovieSortOption | null
  const sort: MovieSortOption =
    rawSort && VALID_SORT_VALUES.has(rawSort)
      ? rawSort
      : DEFAULT_CATALOG_FILTERS.sort

  const parsedPage = parsePositiveInt(searchParams.get('page'))
  const page =
    parsedPage !== null ? Math.min(parsedPage, TMDB_MAX_PAGE) : 1

  return {
    query,
    genreId,
    year,
    sort,
    page,
  }
}

export function buildCatalogSearchParams(
  filters: CatalogFilters,
): URLSearchParams {
  const params = new URLSearchParams()
  const trimmedQuery = filters.query.trim()

  if (trimmedQuery) {
    params.set('q', trimmedQuery)
  }
  if (filters.genreId !== null) {
    params.set('genre', String(filters.genreId))
  }
  if (filters.year !== null) {
    params.set('year', String(filters.year))
  }
  if (filters.sort !== DEFAULT_CATALOG_FILTERS.sort) {
    params.set('sort', filters.sort)
  }
  if (filters.page > 1) {
    params.set('page', String(filters.page))
  }

  return params
}

export function hasActiveCatalogFilters(filters: CatalogFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.genreId !== null ||
    filters.year !== null ||
    filters.sort !== DEFAULT_CATALOG_FILTERS.sort
  )
}
