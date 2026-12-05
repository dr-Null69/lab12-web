import { useParams } from 'react-router'

export function MovieDetailsPage() {
  const { movieId } = useParams()

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold tracking-tight">
        Деталі фільму #{movieId}
      </h1>
      <p className="text-slate-600 dark:text-slate-400">
        Тут будуть опис фільму, акторський склад, рекомендації та відгуки.
      </p>
    </section>
  )
}
