import { QueryClient } from '@tanstack/react-query'
import { isApiError } from '@/shared/api/apiError'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
      retry(failureCount, error) {
        if (isApiError(error) && (error.status === 401 || error.status === 404)) {
          return false
        }
        return failureCount < 1
      },
    },
  },
})
