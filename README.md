# Movie Explorer

> Підсумковий SPA-проєкт курсу React (Лабораторна робота №12, варіант №2 — **Movie Explorer**).

**Movie Explorer** — вебзастосунок для пошуку та дослідження фільмів, акторів і жанрів на базі TMDB API із власним Watchlist, тематичними добірками та системою особистих оцінок і відгуків.

---

## Live Demo

* **Deployed version (Vercel):** `https://<your-app>.vercel.app` *(після деплою на Vercel оновіть це посилання на фактичний URL)*

---

## Предметна область та функціонал

Застосунок об’єднує три пов’язані server-side сутності (**Фільми**, **Жанри**, **Актори**) та клієнтські робочі процеси:

* **Головна сторінка (`/`):**
  * Hero-блок фільму дня з прев’ю та переходом до деталей;
  * швидкий пошук із перенаправленням до каталогу (`/movies?q=...`);
  * швидкі фільтри за жанрами (`/movies?genre=...`);
  * добірки *«У тренді цього тижня»* та *«Найвищий рейтинг»*.
* **Каталог фільмів (`/movies`):**
  * debounced-пошук, фільтрація за жанром і роком випуску, сортування та пагінація;
  * повна синхронізація фільтрів із URL query-параметрами (`?q=...&genre=...&year=...&sort=...&page=...`);
  * збереження історії нещодавніх пошуків та перемикач режиму відображення (`grid` / `list`);
  * стани `loading` (скелетони), `error` (з кнопкою Retry), `empty` та `success`.
* **Детальна сторінка фільму (`/movies/:movieId`):**
  * постер, бекдроп, рейтинг, тривалість, жанри, бюджет/збори, посилання на офіційну сторінку;
  * додавання у Watchlist та швидке перемикання статусу (`Хочу подивитись` / `Переглянуто`);
  * акторський склад (перехід до `/people/:personId`) та рекомендовані фільми;
  * форма оцінки та відгуку (CRUD через TanStack Query `useMutation`).
* **Сторінка актора (`/people/:personId`):**
  * фото, дата й місце народження, біографія (із fallback на англомовний опис та згортанням довгого тексту);
  * фільмографія із зазначенням ролі та локальним сортуванням.
* **Watchlist і власні оцінки (`/watchlist`):**
  * вкладка **Фільми** — фільтрація за статусом (`Усі`, `Хочу подивитись`, `Переглянуто`), добіркою та пошук;
  * вкладка **Добірки** — створення, редагування та видалення власних добірок (форма з Zod-валідацією);
  * вкладка **Мої оцінки** — список усіх відгуків зі статистикою (кількість оцінених фільмів та середня оцінка), редагуванням, видаленням і приховуванням спойлерів.

---

## Технологічний стек

* **React 19** + **TypeScript** (`strict: true`) + **Vite**
* **Tailwind CSS v4** (class-based dark mode через `@custom-variant dark`)
* **React Router** (`createBrowserRouter`, dynamic params, `useSearchParams`)
* **TanStack Query** (`QueryClient`, `useQuery`, `useMutation`, `keepPreviousData`)
* **Zustand** (`persist` middleware для `localStorage`)
* **React Hook Form + Zod** (`@hookform/resolvers/zod`)
* **Lucide React** (іконки)
* **Vitest + React Testing Library + jsdom** (юніт- і компонентні тести)

---

## Локальний запуск та налаштування ключа TMDB

### 1. Вимоги
* **Node.js** `22.22` або новіша версія (перевірено на `v24.21.0`).
* **npm** `10+`.

### 2. Отримання ключа TMDB
Застосунок використовує **API Read Access Token (v4 auth)** (Bearer-токен), а не короткий v3 API Key:
1. Зареєструйтесь або увійдіть на [themoviedb.org](https://www.themoviedb.org/).
2. Відкрийте [Налаштування API TMDB](https://www.themoviedb.org/settings/api).
3. Скопіюйте значення поля **API Read Access Token** (довгий JWT-токен).

### 3. Конфігурація `.env`
У корені проєкту поруч із `.env.example` створіть файл `.env` та додайте скопійований токен:

```env
VITE_TMDB_ACCESS_TOKEN=ваш_довгий_tmdb_read_access_token
```

> Файл `.env` уже додано до `.gitignore` і не потрапляє в репозиторій.

### 4. Встановлення та команди запуску

```bash
# Встановити залежності
npm install

# Запустити dev-сервер (http://localhost:5173)
npm run dev

# Перевірити типи TypeScript
npm run typecheck

# Запустити ESLint (--max-warnings=0)
npm run lint

# Запустити тести (Vitest)
npm run test

# Зібрати production-версію у dist/
npm run build

# Локально переглянути зібраний dist/
npm run preview
```

---

## Деплой (Vercel)

У корені репозиторію налаштовано файл `vercel.json` із SPA-перенаправленням усіх маршрутів на `/index.html` (щоб прямі переходи та перезавантаження сторінок виду `/movies/693134` або `/watchlist?tab=reviews` працювали без 404).

Для розгортання:
1. Імпортуйте GitHub-репозиторій у Vercel (Framework Preset: **Vite**).
2. У розділі **Settings → Environment Variables** додайте змінну `VITE_TMDB_ACCESS_TOKEN` із вашим TMDB Read Access Token.
3. Запустіть Deploy та вкажіть отримане посилання у розділі **Live Demo** вище.

---

## Архітектура проєкту

Для організації коду обрано підхід **feature-first**, оскільки застосунок має кілька незалежних бізнес-доменів (`movies`, `people`, `watchlist`, `reviews`), кожен із яких інкапсулює власні моделі, API/DTO-шар, хуки та UI-компоненти.

```text
src/
├── app/            # Глобальна ініціалізація: QueryClient, AppProviders, Router, RootLayout
├── pages/          # Компоненти сторінок-маршрутів (композиція фіч і керування URL-параметрами)
├── features/
│   ├── movies/     # Каталог, деталі фільму, жанри, актори, рекомендації (DTO -> Mapper -> Repository)
│   ├── people/     # Профіль актора та фільмографія (PersonRepository)
│   ├── reviews/    # CRUD оцінок і відгуків (ReviewRepository + useMutation + RHF/Zod)
│   └── watchlist/  # Watchlist і добірки (Zustand store + CollectionForm з RHF/Zod)
├── shared/         # Інфраструктурний та UI-шар без бізнес-логіки (httpClient, ApiError, UI kit, theme/toast stores)
└── test/           # Setup та тести (mappers, store, форма, стани каталогу)
```

### Напрямок залежностей та потік даних

* **Напрямок залежностей:** `app` / `pages` → `features` → `shared`. Спільний шар `shared` не залежить від `features` або `pages`.
* **HTTP та Repository:** уся HTTP-взаємодія ізольована в `src/shared/api/httpClient.ts` (автоматично додає `Authorization: Bearer`, query-параметри, `AbortSignal` та нормалізує помилки в `ApiError`).
* **Потік даних від API до UI:**
  `TMDB API` → `httpClient.get()` → `DTO (snake_case)` → `Mapper` → `Repository` (`tmdbMovieRepository`, `tmdbPersonRepository`) → `TanStack Query` (`useQuery` / `useMutation`) → `UI-компоненти`.
* **Client-owned CRUD:** оскільки TMDB API не зберігає персональні текстові рецензії без OAuth-сесії, повний CRUD відгуків інкапсульовано за інтерфейсом `ReviewRepository` (`localReviewRepository` із `localStorage` persistence та асинхронним API), а поверх нього працює TanStack Query.

---

## Розподіл стану (Server State vs Client/UI State vs URL State)

| Тип стану | Інструмент | Що зберігається |
|---|---|---|
| **Server state** | **TanStack Query** (`movieKeys`, `personKeys`, `reviewKeys`) | Каталог фільмів, жанри, деталі фільмів, актори, рекомендації, фільмографія, а також оцінки/відгуки (`useQuery` + `useMutation` з інвалідацією кешу) |
| **URL state** | **React Router** (`useSearchParams`) | Пошук `q`, жанр `genre`, рік `year`, сортування `sort`, сторінка `page` у `/movies`; активна вкладка `tab`, статус `status` і добірка `collection` у `/watchlist` |
| **Client / UI state** | **Zustand** (`useWatchlistStore`, `usePreferencesStore`, `useToastStore`) | Watchlist (`planned` / `watched`) і власні добірки (`persist`), тема `light \| dark`, режим відображення `grid \| list`, історія пошуку (`persist`), а також черги toast-сповіщень замість `alert()` |

---

## Реалізовані розширення

1. **Темна тема з persistence** — визначення системної теми, перемикач у шапці та збереження вибору в `localStorage` (`usePreferencesStore`).
2. **Додаткові юніт- та компонентні тести** — 17 тестів на Vitest + React Testing Library (`src/test/`).
