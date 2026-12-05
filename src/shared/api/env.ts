export const env = {
  tmdbAccessToken: import.meta.env.VITE_TMDB_ACCESS_TOKEN?.trim() ?? '',
  tmdbBaseUrl: 'https://api.themoviedb.org/3',
  tmdbImageBaseUrl: 'https://image.tmdb.org/t/p',
} as const

export function hasTmdbToken(): boolean {
  return Boolean(env.tmdbAccessToken)
}
