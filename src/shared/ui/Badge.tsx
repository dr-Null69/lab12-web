import { Star } from 'lucide-react'
import type { ReactNode } from 'react'

export type BadgeVariant = 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose'

export interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral:
    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  indigo:
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  emerald:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber:
    'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
}

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  )
}

export interface RatingBadgeProps {
  rating: number
  className?: string
}

export function RatingBadge({ rating, className = '' }: RatingBadgeProps) {
  const variant: BadgeVariant =
    rating >= 7.5 ? 'emerald' : rating >= 5.5 ? 'amber' : 'rose'

  return (
    <Badge variant={variant} className={className}>
      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
      <span>{rating > 0 ? rating.toFixed(1) : 'N/A'}</span>
    </Badge>
  )
}
