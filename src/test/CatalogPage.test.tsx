import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { tmdbMovieRepository } from '@/features/movies/api/movie.repository'
import type { Movie, PaginatedResult } from '@/features/movies/model/movie.types'
import { CatalogPage } from '@/pages/CatalogPage'

const sampleMovie: Movie = {
  id: 693134,
  title: 'Дюна: Частина друга',
  originalTitle: 'Dune: Part Two',
  overview: 'Продовження саги.',
  posterUrl: null,
  backdropUrl: null,
  releaseDate: '2024-02-27',
  releaseYear: 2024,
  rating: 8.4,
  voteCount: 4500,
  popularity: 850,
  genreIds: [878],
}

function renderCatalogPage(initialEntry = '/movies') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <CatalogPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('CatalogPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders loading skeletons while catalog query is pending', () => {
    vi.spyOn(tmdbMovieRepository, 'getGenres').mockResolvedValue([])
    vi.spyOn(tmdbMovieRepository, 'getCatalogMovies').mockReturnValue(
      new Promise<PaginatedResult<Movie>>(() => {}),
    )

    renderCatalogPage()

    expect(
      screen.getByLabelText('Завантаження каталогу фільмів'),
    ).toBeInTheDocument()
  })

  it('renders movie cards and genre badges on success', async () => {
    vi.spyOn(tmdbMovieRepository, 'getGenres').mockResolvedValue([
      { id: 878, name: 'Фантастика' },
    ])
    vi.spyOn(tmdbMovieRepository, 'getCatalogMovies').mockResolvedValue({
      items: [sampleMovie],
      page: 1,
      totalPages: 1,
      totalResults: 1,
    })

    renderCatalogPage()

    expect(await screen.findByText('Дюна: Частина друга')).toBeInTheDocument()
    const card = screen.getByRole('article')
    expect(within(card).getByText('Фантастика')).toBeInTheDocument()
    expect(screen.getByText(/Знайдено результатів:/)).toBeInTheDocument()
  })

  it('renders error state and retries fetching when Retry is clicked', async () => {
    const user = userEvent.setup()
    vi.spyOn(tmdbMovieRepository, 'getGenres').mockResolvedValue([])
    const getCatalogSpy = vi
      .spyOn(tmdbMovieRepository, 'getCatalogMovies')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        items: [sampleMovie],
        page: 1,
        totalPages: 1,
        totalResults: 1,
      })

    renderCatalogPage()

    expect(
      await screen.findByText('Помилка завантаження каталогу'),
    ).toBeInTheDocument()
    expect(screen.getByText('Network error')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await screen.findByText('Дюна: Частина друга')).toBeInTheDocument()
    expect(getCatalogSpy).toHaveBeenCalledTimes(2)
  })

  it('renders empty state when repository returns no movies', async () => {
    vi.spyOn(tmdbMovieRepository, 'getGenres').mockResolvedValue([])
    vi.spyOn(tmdbMovieRepository, 'getCatalogMovies').mockResolvedValue({
      items: [],
      page: 1,
      totalPages: 0,
      totalResults: 0,
    })

    renderCatalogPage()

    expect(
      await screen.findByText('Фільмів за заданими критеріями не знайдено'),
    ).toBeInTheDocument()
  })
})
