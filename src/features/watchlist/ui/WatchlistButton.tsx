import { BookmarkCheck, BookmarkPlus } from 'lucide-react'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import type { WatchlistMovieSnapshot } from '@/features/watchlist/model/watchlist.types'
import { useToastStore } from '@/shared/store/useToastStore'
import { Button } from '@/shared/ui/Button'

export interface WatchlistButtonProps {
  movie: WatchlistMovieSnapshot
  size?: 'sm' | 'md'
  fullWidth?: boolean
}

export function WatchlistButton({
  movie,
  size = 'md',
  fullWidth = false,
}: WatchlistButtonProps) {
  const isSaved = useWatchlistStore((state) =>
    state.items.some((item) => item.id === movie.id),
  )
  const toggleWatchlist = useWatchlistStore((state) => state.toggleWatchlist)
  const showToast = useToastStore((state) => state.showToast)

  const handleToggle = () => {
    const added = toggleWatchlist(movie)
    if (added) {
      showToast(`«${movie.title}» додано до Watchlist`, 'success')
    } else {
      showToast(`«${movie.title}» видалено з Watchlist`, 'info')
    }
  }

  return (
    <Button
      variant={isSaved ? 'primary' : 'secondary'}
      size={size}
      onClick={handleToggle}
      aria-pressed={isSaved}
      className={fullWidth ? 'w-full' : undefined}
      leftIcon={
        isSaved ? (
          <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
        ) : (
          <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
        )
      }
    >
      {isSaved ? 'У Watchlist' : 'Додати у Watchlist'}
    </Button>
  )
}
