import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        Сторінку не знайдено
      </h1>
      <p className="mt-2 max-w-md text-slate-600 dark:text-slate-400">
        Можливо, посилання застаріло або було введено некоректну адресу.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Повернутися на головну
      </Link>
    </section>
  )
}
