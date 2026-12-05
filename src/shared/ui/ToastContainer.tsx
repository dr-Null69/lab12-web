import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useToastStore, type ToastVariant } from '@/shared/store/useToastStore'

const variantStyles: Record<ToastVariant, string> = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/90 dark:text-emerald-100',
  error:
    'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/90 dark:text-rose-100',
  info: 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100',
}

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === 'success') {
    return (
      <CheckCircle2
        className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
        aria-hidden="true"
      />
    )
  }
  if (variant === 'error') {
    return (
      <XCircle
        className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
        aria-hidden="true"
      />
    )
  }
  return (
    <Info
      className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
      aria-hidden="true"
    />
  )
}

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts)
  const removeToast = useToastStore((state) => state.removeToast)

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Сповіщення"
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={[
            'flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg',
            variantStyles[toast.variant],
          ].join(' ')}
        >
          <div className="flex items-start gap-2.5">
            <ToastIcon variant={toast.variant} />
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Закрити сповіщення"
            className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}
