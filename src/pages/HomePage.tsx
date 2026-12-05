import { Link } from 'react-router'

export function HomePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Відкривайте світ кіно
      </h1>
      <p className="max-w-2xl text-slate-600 dark:text-slate-400">
        Головна сторінка Movie Explorer. Незабаром тут з’являться трендові
        фільми, топ-добірки та швидкий пошук за жанрами.
      </p>
      <Link
        to="/movies"
        className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Перейти до каталогу
      </Link>
    </section>
  )
}
