import { beforeEach, describe, expect, it } from 'vitest'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import type { WatchlistMovieSnapshot } from '@/features/watchlist/model/watchlist.types'

const sampleMovie: WatchlistMovieSnapshot = {
  id: 550,
  title: 'Бійцівський клуб',
  posterUrl: 'https://image.tmdb.org/t/p/w500/poster.jpg',
  releaseYear: 1999,
  rating: 8.4,
  genreIds: [18],
}

describe('useWatchlistStore', () => {
  beforeEach(() => {
    useWatchlistStore.setState({ items: [], collections: [] })
  })

  it('adds and removes a movie via toggleWatchlist', () => {
    const added = useWatchlistStore.getState().toggleWatchlist(sampleMovie)
    expect(added).toBe(true)

    const itemsAfterAdd = useWatchlistStore.getState().items
    expect(itemsAfterAdd).toHaveLength(1)
    expect(itemsAfterAdd[0]?.status).toBe('planned')
    expect(itemsAfterAdd[0]?.collectionIds).toEqual([])

    const removed = useWatchlistStore.getState().toggleWatchlist(sampleMovie)
    expect(removed).toBe(false)
    expect(useWatchlistStore.getState().items).toHaveLength(0)
  })

  it('updates movie watch status', () => {
    useWatchlistStore.getState().toggleWatchlist(sampleMovie)
    useWatchlistStore.getState().setWatchStatus(sampleMovie.id, 'watched')

    expect(useWatchlistStore.getState().items[0]?.status).toBe('watched')
  })

  it('creates, updates, links movies, and cleans up deleted collections', () => {
    useWatchlistStore.getState().toggleWatchlist(sampleMovie)

    const created = useWatchlistStore.getState().createCollection({
      name: 'Культове кіно',
      description: 'Фільми 90-х',
      color: 'indigo',
    })

    expect(useWatchlistStore.getState().collections).toHaveLength(1)

    useWatchlistStore
      .getState()
      .toggleMovieInCollection(sampleMovie.id, created.id)
    expect(useWatchlistStore.getState().items[0]?.collectionIds).toEqual([
      created.id,
    ])

    useWatchlistStore.getState().updateCollection(created.id, {
      name: 'Класика 90-х',
      description: 'Оновлений опис',
      color: 'emerald',
    })
    expect(useWatchlistStore.getState().collections[0]?.name).toBe(
      'Класика 90-х',
    )

    useWatchlistStore.getState().deleteCollection(created.id)
    expect(useWatchlistStore.getState().collections).toHaveLength(0)
    expect(useWatchlistStore.getState().items[0]?.collectionIds).toEqual([])
  })

  it('persists watchlist state to localStorage', () => {
    useWatchlistStore.getState().toggleWatchlist(sampleMovie)

    const raw = window.localStorage.getItem('movie-explorer:watchlist')
    expect(raw).not.toBeNull()
    expect(raw).toContain('Бійцівський клуб')
  })
})
