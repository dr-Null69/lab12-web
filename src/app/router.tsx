import { Suspense, lazy, type ComponentType } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router'
import { RootLayout } from '@/app/layouts/RootLayout'

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const CatalogPage = lazy(() =>
  import('@/pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
)
const MovieDetailsPage = lazy(() =>
  import('@/pages/MovieDetailsPage').then((m) => ({
    default: m.MovieDetailsPage,
  })),
)
const PersonDetailsPage = lazy(() =>
  import('@/pages/PersonDetailsPage').then((m) => ({
    default: m.PersonDetailsPage,
  })),
)
const WatchlistPage = lazy(() =>
  import('@/pages/WatchlistPage').then((m) => ({ default: m.WatchlistPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

function RouteFallback() {
  return (
    <div
      className="flex min-h-[40vh] items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        <span>Завантаження сторінки...</span>
      </div>
    </div>
  )
}

function withSuspense(Component: ComponentType) {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Component />
    </Suspense>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: withSuspense(HomePage) },
      { path: 'movies', element: withSuspense(CatalogPage) },
      { path: 'movies/:movieId', element: withSuspense(MovieDetailsPage) },
      { path: 'people/:personId', element: withSuspense(PersonDetailsPage) },
      { path: 'watchlist', element: withSuspense(WatchlistPage) },
      { path: '*', element: withSuspense(NotFoundPage) },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
