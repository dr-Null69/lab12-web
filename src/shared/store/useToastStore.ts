import { create } from 'zustand'

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
}

interface ToastState {
  toasts: ToastItem[]
  showToast: (message: string, variant?: ToastVariant, durationMs?: number) => void
  removeToast: (id: string) => void
}

const DEFAULT_DURATION_MS = 3500

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],

  showToast(message, variant = 'info', durationMs = DEFAULT_DURATION_MS) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    set((state) => ({
      toasts: [...state.toasts, { id, message, variant }].slice(-4),
    }))

    if (durationMs > 0) {
      setTimeout(() => {
        get().removeToast(id)
      }, durationMs)
    }
  },

  removeToast(id) {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
  },
}))
