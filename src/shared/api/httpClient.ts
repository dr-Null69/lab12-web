import { ApiError } from './apiError'
import { env } from './env'

export interface HttpRequestOptions {
  params?: Record<string, string | number | boolean | undefined>
  signal?: AbortSignal
  headers?: HeadersInit
}

interface TmdbErrorPayload {
  status_message?: string
  status_code?: number
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = new URL(`${env.tmdbBaseUrl}${normalizedPath}`)

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url.toString()
}

export const httpClient = {
  async get<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    if (!env.tmdbAccessToken) {
      throw new ApiError(
        'Відсутній VITE_TMDB_ACCESS_TOKEN. Додайте токен TMDB у файл .env.',
        401,
        'MISSING_TOKEN',
      )
    }

    const url = buildUrl(path, options.params)
    const headers = new Headers(options.headers)
    headers.set('Authorization', `Bearer ${env.tmdbAccessToken}`)
    headers.set('Accept', 'application/json')

    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: options.signal,
    })

    if (!response.ok) {
      let message = `HTTP помилка ${response.status}`
      let code: string | undefined
      let details: unknown

      try {
        const payload = (await response.json()) as TmdbErrorPayload
        details = payload
        if (payload.status_message) {
          message = payload.status_message
        }
        if (payload.status_code !== undefined) {
          code = String(payload.status_code)
        }
      } catch {
        // Response body is not JSON; keep default HTTP status message
      }

      throw new ApiError(message, response.status, code, details)
    }

    return (await response.json()) as T
  },
}
