import { Bookmark, Clapperboard, Film, Home, Moon, Sun } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import {
  applyThemeToDocument,
  usePreferencesStore,
} from '@/shared/store/usePreferencesStore'
import { ToastContainer } from '@/shared/ui/ToastContainer'

const navItems = [
  { to: '/', label: 'Головна', icon: Home, end: true },
  { to: '/movies', label: 'Каталог', icon: Clapperboard, end: false },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark, end: false },
] as const

export function RootLayout() {
  const theme = usePreferencesStore((state) => state.theme)
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme)
  const watchlistCount = useWatchlistStore((state) => state.items.length)

  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Film className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>Movie Explorer</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav aria-label="Головна навігація" className="flex items-center gap-1 sm:gap-2">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    [
                      'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                  {to === '/watchlist' && watchlistCount > 0 ? (
                    <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white">
                      {watchlistCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Увімкнути світлу тему'
                  : 'Увімкнути темну тему'
              }
              title={
                theme === 'dark'
                  ? 'Увімкнути світлу тему'
                  : 'Увімкнути темну тему'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p>Movie Explorer — підсумковий SPA-проєкт на React 19.</p>
          <p>Дані про фільми надано TMDB API.</p>
        </div>
      </footer>

      <ToastContainer />
    </div>
  )
}
