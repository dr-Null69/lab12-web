import { Bookmark, FolderHeart, MessageSquareQuote } from 'lucide-react'
import type { WatchlistTab } from '@/features/watchlist/model/watchlist.types'
import { Badge } from '@/shared/ui/Badge'

export interface WatchlistTabsProps {
  activeTab: WatchlistTab
  moviesCount: number
  collectionsCount: number
  reviewsCount?: number
  onTabChange: (tab: WatchlistTab) => void
}

export function WatchlistTabs({
  activeTab,
  moviesCount,
  collectionsCount,
  reviewsCount,
  onTabChange,
}: WatchlistTabsProps) {
  const tabs: ReadonlyArray<{
    id: WatchlistTab
    label: string
    count?: number
    icon: typeof Bookmark
  }> = [
    { id: 'movies', label: 'Фільми', count: moviesCount, icon: Bookmark },
    {
      id: 'collections',
      label: 'Добірки',
      count: collectionsCount,
      icon: FolderHeart,
    },
    {
      id: 'reviews',
      label: 'Мої оцінки',
      count: reviewsCount,
      icon: MessageSquareQuote,
    },
  ]

  return (
    <div
      role="tablist"
      aria-label="Розділи Watchlist"
      className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
    >
      {tabs.map(({ id, label, count, icon: Icon }) => {
        const isActive = activeTab === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(id)}
            className={[
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
            ].join(' ')}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
            {count !== undefined ? (
              <Badge
                variant={isActive ? 'indigo' : 'neutral'}
                className={
                  isActive
                    ? 'bg-white/20 text-white dark:bg-white/20 dark:text-white'
                    : undefined
                }
              >
                {count}
              </Badge>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
