# Pulse Commerce

Production-style React dashboard: JWT auth against [DummyJSON](https://dummyjson.com), Redux Toolkit + redux-persist, React Router, MUI with custom theme, Framer Motion, Recharts analytics, and a command palette (**Ctrl/⌘ + K**).

## Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

## Setup

```bash
npm install
```

Copy environment defaults:

```bash
copy .env.example .env
```

On Unix:

```bash
cp .env.example .env
```

`VITE_API_BASE_URL` must point at DummyJSON (`https://dummyjson.com`) unless you use a compatible proxy.

## Scripts

| Script        | Description                          |
| ------------- | ------------------------------------ |
| `npm run dev` | Vite dev server (default port 5173)   |
| `npm run build` | Typecheck + production bundle       |
| `npm run preview` | Serve `dist` locally              |
| `npm run lint` | ESLint                               |
| `npm run format` | Prettier (src + config files)      |

## Demo login (DummyJSON)

Use any valid DummyJSON user. Examples:

- **Username:** `emilys` — **Password:** `emilyspass`
- **Username:** `atuny0` — **Password:** `9uQFF1Lh`

Registration creates a user via `POST /users/add` and then signs you in with the same credentials.

## Architecture (high level)

- **`src/app/`** — Theme (`createAppTheme`), `AppProviders` (Redux, persist, router, MUI, toasts).
- **`src/redux/`** — Store, `authSlice`, `productsSlice`, `uiSlice`, logger middleware.
- **`src/services/`** — Axios instance with JWT header sync + DummyJSON API wrappers.
- **`src/pages/`** — Lazy-loaded routes (login, register, products workspace).
- **`src/components/`** — Layout shell, command palette, product modals, analytics deck.
- **`src/routes/`** — `ProtectedRoute`, `AppRoutes` with code-splitting.
- **`src/hooks/`** — Debounced search and keyboard shortcut helpers.
- **`src/animations/`** — Shared Framer Motion variants.

Absolute imports use the `@/` alias (`vite.config.ts` + `tsconfig.app.json`).

## Deployment

```bash
npm run build
```

Upload the `dist/` folder to any static host (Netlify, Vercel, S3, Azure Static Web Apps, etc.). Configure SPA fallback so client-side routes resolve to `index.html`.

## GitHub

Initialize a repository locally:

```bash
git init
git add .
git commit -m "Initial Pulse Commerce implementation"
```

Create a remote on GitHub and push (`git remote add origin …`, `git push -u origin main`).
