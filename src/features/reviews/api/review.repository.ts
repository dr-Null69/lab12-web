import type {
  MovieReview,
  UpsertMovieReviewInput,
} from '@/features/reviews/model/review.types'

export interface ReviewRepository {
  getAll: (signal?: AbortSignal) => Promise<MovieReview[]>
  getByMovieId: (
    movieId: number,
    signal?: AbortSignal,
  ) => Promise<MovieReview | null>
  upsert: (input: UpsertMovieReviewInput) => Promise<MovieReview>
  remove: (reviewId: string) => Promise<void>
}

const STORAGE_KEY = 'movie-explorer:reviews'

function getDelayMs(): number {
  return import.meta.env.MODE === 'test' ? 10 : 280
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'))
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    const onAbort = () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function readReviewsFromStorage(): MovieReview[] {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return (parsed as MovieReview[]).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    )
  } catch {
    return []
  }
}

function writeReviewsToStorage(reviews: MovieReview[]): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews))
}

function createReviewId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export const localReviewRepository: ReviewRepository = {
  async getAll(signal) {
    await waitWithAbort(getDelayMs(), signal)
    return readReviewsFromStorage()
  },

  async getByMovieId(movieId, signal) {
    await waitWithAbort(getDelayMs(), signal)
    const reviews = readReviewsFromStorage()
    return reviews.find((review) => review.movieId === movieId) ?? null
  },

  async upsert(input) {
    await waitWithAbort(getDelayMs())
    const reviews = readReviewsFromStorage()
    const now = new Date().toISOString()
    const existingIndex = reviews.findIndex(
      (review) => review.movieId === input.movieId,
    )

    if (existingIndex >= 0) {
      const existing = reviews[existingIndex]
      const updated: MovieReview = {
        ...existing,
        movieTitle: input.movieTitle,
        moviePosterUrl: input.moviePosterUrl,
        movieReleaseYear: input.movieReleaseYear,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        watchedAt: input.watchedAt,
        hasSpoilers: input.hasSpoilers,
        updatedAt: now,
      }
      const next = [
        updated,
        ...reviews.filter((review) => review.id !== existing.id),
      ]
      writeReviewsToStorage(next)
      return updated
    }

    const created: MovieReview = {
      id: createReviewId(),
      movieId: input.movieId,
      movieTitle: input.movieTitle,
      moviePosterUrl: input.moviePosterUrl,
      movieReleaseYear: input.movieReleaseYear,
      rating: input.rating,
      title: input.title,
      comment: input.comment,
      watchedAt: input.watchedAt,
      hasSpoilers: input.hasSpoilers,
      createdAt: now,
      updatedAt: now,
    }

    writeReviewsToStorage([created, ...reviews])
    return created
  },

  async remove(reviewId) {
    await waitWithAbort(getDelayMs())
    const reviews = readReviewsFromStorage()
    writeReviewsToStorage(reviews.filter((review) => review.id !== reviewId))
  },
}
