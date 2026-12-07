import { RouterProvider, createBrowserRouter } from 'react-router'
import { RootLayout } from '@/app/layouts/RootLayout'
import { CatalogPage } from '@/pages/CatalogPage'
import { HomePage } from '@/pages/HomePage'
import { MovieDetailsPage } from '@/pages/MovieDetailsPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PersonDetailsPage } from '@/pages/PersonDetailsPage'
import { WatchlistPage } from '@/pages/WatchlistPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'movies', element: <CatalogPage /> },
      { path: 'movies/:movieId', element: <MovieDetailsPage /> },
      { path: 'people/:personId', element: <PersonDetailsPage /> },
      { path: 'watchlist', element: <WatchlistPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
