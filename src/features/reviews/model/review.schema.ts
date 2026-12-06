import { z } from 'zod'

export const reviewSchema = z.object({
  rating: z
    .number({ message: 'Оберіть оцінку від 1 до 10' })
    .int('Оцінка має бути цілим числом')
    .min(1, 'Мінімальна оцінка — 1')
    .max(10, 'Максимальна оцінка — 10'),
  title: z
    .string()
    .trim()
    .min(3, 'Заголовок має містити щонайменше 3 символи')
    .max(80, 'Максимум 80 символів'),
  comment: z
    .string()
    .trim()
    .min(10, 'Відгук має містити щонайменше 10 символів')
    .max(1000, 'Максимум 1000 символів'),
  watchedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Вкажіть дату перегляду')
    .refine((value) => value <= new Date().toISOString().slice(0, 10), {
      message: 'Дата перегляду не може бути в майбутньому',
    }),
  hasSpoilers: z.boolean(),
})

export type ReviewFormValues = z.infer<typeof reviewSchema>
