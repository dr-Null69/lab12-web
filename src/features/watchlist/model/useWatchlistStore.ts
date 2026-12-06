import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CollectionFormValues } from './collection.schema'
import type {
  MovieCollection,
  WatchStatus,
  WatchlistMovieItem,
  WatchlistMovieSnapshot,
} from './watchlist.types'

interface WatchlistState {
  items: WatchlistMovieItem[]
  collections: MovieCollection[]
  toggleWatchlist: (
    movie: WatchlistMovieSnapshot,
    initialStatus?: WatchStatus,
  ) => boolean
  removeFromWatchlist: (movieId: number) => void
  setWatchStatus: (movieId: number, status: WatchStatus) => void
  createCollection: (values: CollectionFormValues) => MovieCollection
  updateCollection: (collectionId: string, values: CollectionFormValues) => void
  deleteCollection: (collectionId: string) => void
  toggleMovieInCollection: (movieId: number, collectionId: string) => void
}

function createCollectionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `col-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],
      collections: [],

      toggleWatchlist(movie, initialStatus = 'planned') {
        const exists = get().items.some((item) => item.id === movie.id)
        if (exists) {
          set((state) => ({
            items: state.items.filter((item) => item.id !== movie.id),
          }))
          return false
        }

        const newItem: WatchlistMovieItem = {
          id: movie.id,
          title: movie.title,
          posterUrl: movie.posterUrl,
          releaseYear: movie.releaseYear,
          rating: movie.rating,
          genreIds: movie.genreIds,
          status: initialStatus,
          addedAt: new Date().toISOString(),
          collectionIds: [],
        }

        set((state) => ({
          items: [newItem, ...state.items],
        }))
        return true
      },

      removeFromWatchlist(movieId) {
        set((state) => ({
          items: state.items.filter((item) => item.id !== movieId),
        }))
      },

      setWatchStatus(movieId, status) {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === movieId ? { ...item, status } : item,
          ),
        }))
      },

      createCollection(values) {
        const collection: MovieCollection = {
          id: createCollectionId(),
          name: values.name,
          description: values.description,
          color: values.color,
          createdAt: new Date().toISOString(),
        }

        set((state) => ({
          collections: [collection, ...state.collections],
        }))
        return collection
      },

      updateCollection(collectionId, values) {
        set((state) => ({
          collections: state.collections.map((collection) =>
            collection.id === collectionId
              ? {
                  ...collection,
                  name: values.name,
                  description: values.description,
                  color: values.color,
                }
              : collection,
          ),
        }))
      },

      deleteCollection(collectionId) {
        set((state) => ({
          collections: state.collections.filter(
            (collection) => collection.id !== collectionId,
          ),
          items: state.items.map((item) => ({
            ...item,
            collectionIds: item.collectionIds.filter(
              (id) => id !== collectionId,
            ),
          })),
        }))
      },

      toggleMovieInCollection(movieId, collectionId) {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== movieId) return item
            const inCollection = item.collectionIds.includes(collectionId)
            return {
              ...item,
              collectionIds: inCollection
                ? item.collectionIds.filter((id) => id !== collectionId)
                : [...item.collectionIds, collectionId],
            }
          }),
        }))
      },
    }),
    {
      name: 'movie-explorer:watchlist',
    },
  ),
)
