export type WatchStatus = 'planned' | 'watched'

export type CollectionColor = 'indigo' | 'emerald' | 'amber' | 'rose'

export type WatchlistTab = 'movies' | 'collections' | 'reviews'

export interface WatchlistMovieSnapshot {
  id: number
  title: string
  posterUrl: string | null
  releaseYear: number | null
  rating: number
  genreIds: number[]
}

export interface WatchlistMovieItem extends WatchlistMovieSnapshot {
  status: WatchStatus
  addedAt: string
  collectionIds: string[]
}

export interface MovieCollection {
  id: string
  name: string
  description: string
  color: CollectionColor
  createdAt: string
}
