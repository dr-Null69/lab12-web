import { zodResolver } from '@hookform/resolvers/zod'
import { RotateCcw, Star } from 'lucide-react'
import { useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  reviewSchema,
  type ReviewFormValues,
} from '@/features/reviews/model/review.schema'
import { Button } from '@/shared/ui/Button'

export interface MovieReviewFormProps {
  initialValues?: ReviewFormValues
  isPending?: boolean
  errorMessage?: string | null
  submitLabel?: string
  onSubmit: (values: ReviewFormValues) => void
  onRetry?: () => void
  onCancel?: () => void
}

const SCORE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10)
}

export function MovieReviewForm({
  initialValues,
  isPending = false,
  errorMessage = null,
  submitLabel = 'Зберегти відгук',
  onSubmit,
  onRetry,
  onCancel,
}: MovieReviewFormProps) {
  const titleId = useId()
  const commentId = useId()
  const watchedAtId = useId()
  const spoilersId = useId()

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: initialValues ?? {
      rating: 8,
      title: '',
      comment: '',
      watchedAt: getTodayDateString(),
      hasSpoilers: false,
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <fieldset className="space-y-2" disabled={isPending}>
        <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Ваша оцінка (1–10)
        </legend>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <div className="flex flex-wrap gap-1.5">
              {SCORE_VALUES.map((score) => {
                const isSelected = field.value === score
                return (
                  <button
                    key={score}
                    type="button"
                    disabled={isPending}
                    aria-pressed={isSelected}
                    aria-label={`Оцінка ${score} з 10`}
                    onClick={() => field.onChange(score)}
                    className={[
                      'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border px-2 text-sm font-semibold transition-colors',
                      'disabled:cursor-not-allowed disabled:opacity-60',
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800',
                    ].join(' ')}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${isSelected ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{score}</span>
                  </button>
                )
              })}
            </div>
          )}
        />
        {errors.rating ? (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {errors.rating.message}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={titleId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Заголовок відгуку
          </label>
          <input
            id={titleId}
            type="text"
            disabled={isPending}
            placeholder="Наприклад, Неймовірна атмосфера та фінал"
            {...register('title')}
            aria-invalid={Boolean(errors.title)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.title ? (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {errors.title.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={watchedAtId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Дата перегляду
          </label>
          <input
            id={watchedAtId}
            type="date"
            max={getTodayDateString()}
            disabled={isPending}
            {...register('watchedAt')}
            aria-invalid={Boolean(errors.watchedAt)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.watchedAt ? (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {errors.watchedAt.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={commentId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Текст відгуку
        </label>
        <textarea
          id={commentId}
          rows={4}
          disabled={isPending}
          placeholder="Поділіться враженнями від сюжету, гри акторів та візуальної частини..."
          {...register('comment')}
          aria-invalid={Boolean(errors.comment)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {errors.comment ? (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {errors.comment.message}
          </p>
        ) : null}
      </div>

      <label
        htmlFor={spoilersId}
        className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300"
      >
        <input
          id={spoilersId}
          type="checkbox"
          disabled={isPending}
          {...register('hasSpoilers')}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-900"
        />
        <span>Відгук містить спойлери</span>
      </label>

      {errorMessage ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          <span>{errorMessage}</span>
          {onRetry ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onRetry}
              isLoading={isPending}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Повторити
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isPending}
            onClick={onCancel}
          >
            Скасувати
          </Button>
        ) : null}
        <Button type="submit" variant="primary" isLoading={isPending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
