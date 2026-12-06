import { z } from 'zod'

export const COLLECTION_COLORS = ['indigo', 'emerald', 'amber', 'rose'] as const

export const collectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Назва має містити щонайменше 2 символи')
    .max(40, 'Назва має містити не більше 40 символів'),
  description: z
    .string()
    .trim()
    .max(160, 'Опис має містити не більше 160 символів'),
  color: z.enum(COLLECTION_COLORS),
})

export type CollectionFormValues = z.infer<typeof collectionSchema>
