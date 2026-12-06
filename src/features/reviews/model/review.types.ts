export interface MovieReview {
  id: string
  movieId: number
  movieTitle: string
  moviePosterUrl: string | null
  movieReleaseYear: number | null
  rating: number
  title: string
  comment: string
  watchedAt: string
  hasSpoilers: boolean
  createdAt: string
  updatedAt: string
}

export interface UpsertMovieReviewInput {
  movieId: number
  movieTitle: string
  moviePosterUrl: string | null
  movieReleaseYear: number | null
  rating: number
  title: string
  comment: string
  watchedAt: string
  hasSpoilers: boolean
}
