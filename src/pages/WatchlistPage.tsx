import {
  Bookmark,
  CheckCircle2,
  Clock,
  Film,
  FolderPlus,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { CollectionFormValues } from '@/features/watchlist/model/collection.schema'
import { useWatchlistStore } from '@/features/watchlist/model/useWatchlistStore'
import type {
  MovieCollection,
  WatchStatus,
  WatchlistTab,
} from '@/features/watchlist/model/watchlist.types'
import { CollectionForm } from '@/features/watchlist/ui/CollectionForm'
import { WatchlistTabs } from '@/features/watchlist/ui/WatchlistTabs'
import { useToastStore } from '@/shared/store/useToastStore'
import { Badge, RatingBadge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Modal } from '@/shared/ui/Modal'

type StatusFilter = 'all' | WatchStatus

function parseTab(raw: string | null): WatchlistTab {
  if (raw === 'collections' || raw === 'reviews') return raw
  return 'movies'
}

function parseStatus(raw: string | null): StatusFilter {
  if (raw === 'planned' || raw === 'watched') return raw
  return 'all'
}

export function WatchlistPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = parseTab(searchParams.get('tab'))
  const statusFilter = parseStatus(searchParams.get('status'))
  const collectionFilter = searchParams.get('collection') ?? ''

  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingCollection, setEditingCollection] =
    useState<MovieCollection | null>(null)
  const [deletingCollection, setDeletingCollection] =
    useState<MovieCollection | null>(null)

  const items = useWatchlistStore((state) => state.items)
  const collections = useWatchlistStore((state) => state.collections)
  const setWatchStatus = useWatchlistStore((state) => state.setWatchStatus)
  const removeFromWatchlist = useWatchlistStore(
    (state) => state.removeFromWatchlist,
  )
  const createCollection = useWatchlistStore((state) => state.createCollection)
  const updateCollection = useWatchlistStore((state) => state.updateCollection)
  const deleteCollection = useWatchlistStore((state) => state.deleteCollection)
  const toggleMovieInCollection = useWatchlistStore(
    (state) => state.toggleMovieInCollection,
  )
  const showToast = useToastStore((state) => state.showToast)

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === 'all' || (key === 'tab' && value === 'movies')) {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    setSearchParams(next)
  }

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false
      }
      if (
        collectionFilter &&
        !item.collectionIds.includes(collectionFilter)
      ) {
        return false
      }
      if (
        normalizedQuery &&
        !item.title.toLowerCase().includes(normalizedQuery)
      ) {
        return false
      }
      return true
    })
  }, [items, statusFilter, collectionFilter, searchQuery])

  const collectionMovieCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      for (const collectionId of item.collectionIds) {
        counts.set(collectionId, (counts.get(collectionId) ?? 0) + 1)
      }
    }
    return counts
  }, [items])

  const handleCreateCollection = (values: CollectionFormValues) => {
    const created = createCollection(values)
    setIsCreateModalOpen(false)
    showToast(`Добірку «${created.name}» створено`, 'success')
  }

  const handleUpdateCollection = (values: CollectionFormValues) => {
    if (!editingCollection) return
    updateCollection(editingCollection.id, values)
    setEditingCollection(null)
    showToast(`Добірку «${values.name}» оновлено`, 'success')
  }

  const handleConfirmDeleteCollection = () => {
    if (!deletingCollection) return
    const name = deletingCollection.name
    deleteCollection(deletingCollection.id)
    if (collectionFilter === deletingCollection.id) {
      updateParams({ collection: null })
    }
    setDeletingCollection(null)
    showToast(`Добірку «${name}» видалено`, 'info')
  }

  const handleResetMovieFilters = () => {
    setSearchQuery('')
    updateParams({ status: null, collection: null })
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Мій Watchlist
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Керуйте списком перегляду, створюйте тематичні добірки та відстежуйте
            власні оцінки.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsCreateModalOpen(true)}
          leftIcon={<FolderPlus className="h-4 w-4" aria-hidden="true" />}
        >
          Нова добірка
        </Button>
      </header>

      <WatchlistTabs
        activeTab={activeTab}
        moviesCount={items.length}
        collectionsCount={collections.length}
        onTabChange={(tab) => updateParams({ tab })}
      />

      {activeTab === 'movies' ? (
        <section className="space-y-5">
          {items.length === 0 ? (
            <EmptyState
              title="Ваш Watchlist порожній"
              description="Додавайте фільми з головної сторінки, каталогу або сторінки деталей, щоб не загубити їх."
              icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
              action={
                <Link
                  to="/movies"
                  className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Перейти до каталогу
                </Link>
              }
            />
          ) : (
            <>
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Фільтр за статусом">
                  {(
                    [
                      { value: 'all', label: 'Усі' },
                      { value: 'planned', label: 'Хочу подивитись' },
                      { value: 'watched', label: 'Переглянуто' },
                    ] as const
                  ).map((option) => (
                    <Button
                      key={option.value}
                      size="sm"
                      variant={
                        statusFilter === option.value ? 'primary' : 'secondary'
                      }
                      onClick={() => updateParams({ status: option.value })}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  {collections.length > 0 ? (
                    <select
                      aria-label="Фільтр за добіркою"
                      value={collectionFilter}
                      onChange={(event) =>
                        updateParams({ collection: event.target.value || null })
                      }
                      className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      <option value="">Усі добірки</option>
                      {collections.map((collection) => (
                        <option key={collection.id} value={collection.id}>
                          {collection.name}
                        </option>
                      ))}
                    </select>
                  ) : null}

                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Пошук у Watchlist..."
                      aria-label="Пошук у Watchlist"
                      className="h-9 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-56 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <EmptyState
                  title="За обраними фільтрами нічого не знайдено"
                  description="Спробуйте змінити статус, добірку або пошуковий запит."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleResetMovieFilters}
                    >
                      Скинути фільтри
                    </Button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredItems.map((item) => {
                    const isWatched = item.status === 'watched'
                    return (
                      <article
                        key={item.id}
                        className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <Link
                          to={`/movies/${item.id}`}
                          className="aspect-2/3 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"
                        >
                          {item.posterUrl ? (
                            <img
                              src={item.posterUrl}
                              alt={item.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-400">
                              <Film className="h-7 w-7" aria-hidden="true" />
                            </div>
                          )}
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/movies/${item.id}`}
                                className="line-clamp-2 text-base font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                              >
                                {item.title}
                              </Link>
                              <RatingBadge rating={item.rating} />
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              {item.releaseYear ? (
                                <span className="text-slate-500 dark:text-slate-400">
                                  {item.releaseYear}
                                </span>
                              ) : null}
                              <Badge variant={isWatched ? 'emerald' : 'amber'}>
                                {isWatched ? 'Переглянуто' : 'Заплановано'}
                              </Badge>
                            </div>

                            {collections.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {collections.map((collection) => {
                                  const isInCollection =
                                    item.collectionIds.includes(collection.id)
                                  return (
                                    <button
                                      key={collection.id}
                                      type="button"
                                      onClick={() =>
                                        toggleMovieInCollection(
                                          item.id,
                                          collection.id,
                                        )
                                      }
                                      aria-pressed={isInCollection}
                                      className={[
                                        'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                                        isInCollection
                                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                                          : 'border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400',
                                      ].join(' ')}
                                    >
                                      {isInCollection ? '✓ ' : '+ '}
                                      {collection.name}
                                    </button>
                                  )
                                })}
                              </div>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                setWatchStatus(
                                  item.id,
                                  isWatched ? 'planned' : 'watched',
                                )
                              }
                              leftIcon={
                                isWatched ? (
                                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                )
                              }
                            >
                              {isWatched
                                ? 'У заплановані'
                                : 'Позначити переглянутим'}
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Видалити «${item.title}» з Watchlist`}
                              onClick={() => {
                                removeFromWatchlist(item.id)
                                showToast(
                                  `«${item.title}» видалено з Watchlist`,
                                  'info',
                                )
                              }}
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                              leftIcon={
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              }
                            >
                              Видалити
                            </Button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </section>
      ) : activeTab === 'collections' ? (
        <section className="space-y-4">
          {collections.length === 0 ? (
            <EmptyState
              title="Ви ще не створили жодної добірки"
              description="Згрупуйте збережені фільми за настроєм, жанром або планами на вихідні."
              icon={<FolderPlus className="h-6 w-6" aria-hidden="true" />}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  Створити першу добірку
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {collections.map((collection) => {
                const count = collectionMovieCounts.get(collection.id) ?? 0
                return (
                  <article
                    key={collection.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <Badge variant={collection.color}>
                          {collection.name}
                        </Badge>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Фільмів: {count}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {collection.description || 'Без опису.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          updateParams({
                            tab: 'movies',
                            collection: collection.id,
                          })
                        }
                      >
                        Переглянути фільми
                      </Button>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Редагувати добірку «${collection.name}»`}
                          onClick={() => setEditingCollection(collection)}
                          leftIcon={
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          }
                        >
                          Редагувати
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Видалити добірку «${collection.name}»`}
                          onClick={() => setDeletingCollection(collection)}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          leftIcon={
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          }
                        >
                          Видалити
                        </Button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      ) : (
        <EmptyState
          title="Ще немає власних оцінок"
          description="Оцінки та відгуки, які ви залишаєте на сторінках фільмів, відображатимуться у цьому розділі."
          action={
            <Link
              to="/movies"
              className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Знайти фільм для оцінки
            </Link>
          }
        />
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Створити нову добірку"
      >
        <CollectionForm
          submitLabel="Створити добірку"
          onSubmit={handleCreateCollection}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editingCollection)}
        onClose={() => setEditingCollection(null)}
        title="Редагувати добірку"
      >
        {editingCollection ? (
          <CollectionForm
            key={editingCollection.id}
            initialValues={{
              name: editingCollection.name,
              description: editingCollection.description,
              color: editingCollection.color,
            }}
            submitLabel="Зберегти зміни"
            onSubmit={handleUpdateCollection}
            onCancel={() => setEditingCollection(null)}
          />
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(deletingCollection)}
        onClose={() => setDeletingCollection(null)}
        title="Видалити добірку?"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ви впевнені, що хочете видалити добірку{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              «{deletingCollection?.name}»
            </span>
            ? Фільми залишаться у вашому Watchlist.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setDeletingCollection(null)}
            >
              Скасувати
            </Button>
            <Button variant="danger" onClick={handleConfirmDeleteCollection}>
              Видалити
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
