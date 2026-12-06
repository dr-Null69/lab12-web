import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import {
  COLLECTION_COLORS,
  collectionSchema,
  type CollectionFormValues,
} from '@/features/watchlist/model/collection.schema'
import type { CollectionColor } from '@/features/watchlist/model/watchlist.types'
import { Button } from '@/shared/ui/Button'

export interface CollectionFormProps {
  initialValues?: CollectionFormValues
  submitLabel?: string
  onSubmit: (values: CollectionFormValues) => void
  onCancel: () => void
}

const COLOR_OPTIONS: ReadonlyArray<{
  value: CollectionColor
  label: string
  dotClass: string
  activeRingClass: string
}> = [
  {
    value: 'indigo',
    label: 'Індіго',
    dotClass: 'bg-indigo-500',
    activeRingClass:
      'peer-checked:border-indigo-500 peer-checked:bg-indigo-50 dark:peer-checked:bg-indigo-500/15',
  },
  {
    value: 'emerald',
    label: 'Смарагдовий',
    dotClass: 'bg-emerald-500',
    activeRingClass:
      'peer-checked:border-emerald-500 peer-checked:bg-emerald-50 dark:peer-checked:bg-emerald-500/15',
  },
  {
    value: 'amber',
    label: 'Бурштиновий',
    dotClass: 'bg-amber-500',
    activeRingClass:
      'peer-checked:border-amber-500 peer-checked:bg-amber-50 dark:peer-checked:bg-amber-500/15',
  },
  {
    value: 'rose',
    label: 'Рожевий',
    dotClass: 'bg-rose-500',
    activeRingClass:
      'peer-checked:border-rose-500 peer-checked:bg-rose-50 dark:peer-checked:bg-rose-500/15',
  },
]

export function CollectionForm({
  initialValues,
  submitLabel = 'Зберегти добірку',
  onSubmit,
  onCancel,
}: CollectionFormProps) {
  const nameId = useId()
  const descriptionId = useId()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionSchema),
    defaultValues: initialValues ?? {
      name: '',
      description: '',
      color: COLLECTION_COLORS[0],
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label
          htmlFor={nameId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Назва добірки
        </label>
        <input
          id={nameId}
          type="text"
          placeholder="Наприклад, Sci-Fi на вихідні"
          {...register('name')}
          aria-invalid={Boolean(errors.name)}
          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {errors.name ? (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={descriptionId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Опис (необов’язково)
        </label>
        <textarea
          id={descriptionId}
          rows={3}
          placeholder="Короткий опис настрою чи тематики добірки..."
          {...register('description')}
          aria-invalid={Boolean(errors.description)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {errors.description ? (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Колір мітки
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COLOR_OPTIONS.map((option) => (
            <label key={option.value} className="cursor-pointer">
              <input
                type="radio"
                value={option.value}
                {...register('color')}
                className="peer sr-only"
              />
              <span
                className={[
                  'flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors',
                  'hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800',
                  option.activeRingClass,
                ].join(' ')}
              >
                <span
                  className={`h-3 w-3 shrink-0 rounded-full ${option.dotClass}`}
                  aria-hidden="true"
                />
                <span>{option.label}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.color ? (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {errors.color.message}
          </p>
        ) : null}
      </fieldset>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Скасувати
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
