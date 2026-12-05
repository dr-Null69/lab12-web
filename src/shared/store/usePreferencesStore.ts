import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark'
export type CatalogViewMode = 'grid' | 'list'

interface PreferencesState {
  theme: ThemeMode
  viewMode: CatalogViewMode
  recentSearches: string[]
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setViewMode: (viewMode: CatalogViewMode) => void
  addRecentSearch: (query: string) => void
  clearRecentSearches: () => void
}

function getSystemTheme(): ThemeMode {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark'
  }
  return 'light'
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      theme: getSystemTheme(),
      viewMode: 'grid',
      recentSearches: [],

      setTheme(theme) {
        applyThemeToDocument(theme)
        set({ theme })
      },

      toggleTheme() {
        const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark'
        applyThemeToDocument(nextTheme)
        set({ theme: nextTheme })
      },

      setViewMode(viewMode) {
        set({ viewMode })
      },

      addRecentSearch(query) {
        const normalized = query.trim()
        if (!normalized) return

        const filtered = get().recentSearches.filter(
          (item) => item.toLowerCase() !== normalized.toLowerCase(),
        )
        set({ recentSearches: [normalized, ...filtered].slice(0, 6) })
      },

      clearRecentSearches() {
        set({ recentSearches: [] })
      },
    }),
    {
      name: 'movie-explorer:preferences',
      onRehydrateStorage() {
        return (state) => {
          if (state) {
            applyThemeToDocument(state.theme)
          }
        }
      },
    },
  ),
)
