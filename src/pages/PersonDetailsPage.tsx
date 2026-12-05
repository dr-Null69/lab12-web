import { useParams } from 'react-router'

export function PersonDetailsPage() {
  const { personId } = useParams()

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold tracking-tight">
        Профіль актора #{personId}
      </h1>
      <p className="text-slate-600 dark:text-slate-400">
        Тут будуть біографія та фільмографія актора.
      </p>
    </section>
  )
}
