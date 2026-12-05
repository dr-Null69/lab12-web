import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  isDisabled?: boolean
}

function getVisiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push('ellipsis')
  for (let page = start; page <= end; page += 1) {
    pages.push(page)
  }
  if (end < total - 1) pages.push('ellipsis')
  pages.push(total)

  return pages
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  isDisabled = false,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const visiblePages = getVisiblePages(currentPage, totalPages)

  return (
    <nav
      aria-label="Пагінація"
      className="flex flex-wrap items-center justify-center gap-1.5 pt-4"
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={isDisabled || currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Попередня сторінка"
        leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
      >
        <span className="hidden sm:inline">Назад</span>
      </Button>

      {visiblePages.map((item, index) =>
        item === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className="px-2 text-sm text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          >
            ...
          </span>
        ) : (
          <Button
            key={item}
            variant={item === currentPage ? 'primary' : 'secondary'}
            size="sm"
            disabled={isDisabled}
            onClick={() => onPageChange(item)}
            aria-label={`Сторінка ${item}`}
            aria-current={item === currentPage ? 'page' : undefined}
          >
            {item}
          </Button>
        ),
      )}

      <Button
        variant="secondary"
        size="sm"
        disabled={isDisabled || currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Наступна сторінка"
      >
        <span className="hidden sm:inline">Далі</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </nav>
  )
}
