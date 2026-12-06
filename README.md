# HireSphere Frontend

React 19 + TypeScript + Vite + Tailwind v4 + TanStack Query. Talks to the
HireSphere Spring Boot API (`/api/v1`).

## Run

```bash
npm install          # not `npm ci`: package.json changed, regenerate the lockfile once
cp .env.example .env.local
npm run dev          # http://localhost:5173
npm run typecheck    # strict TS, zero errors expected
npm run build
```

## Architecture

```
src/
  App.tsx                 route table: lazy pages, role guards, 404
  main.tsx                providers: ErrorBoundary > QueryClient > App
  lib/                    framework-free helpers (storage, errors, format, queryKeys, roles)
  hooks/                  generic hooks (useDebounce)
  types/                  API contract types (mirror the Java DTOs)
  services/               one axios module per backend area (+ apiClient with single-flight refresh)
  context/AuthContext     session state only
  components/
    ui/                   primitives (Button, Card, Badge, ...)
    common/               states (Loader/Skeleton/Empty/Error), ErrorBoundary
    routing/              ProtectedRoute
    layout/               shells only. No auth logic.
  features/<area>/
    hooks/                useQuery / useMutation wrappers  <- data layer
    components/           presentational pieces
    *Page.tsx             screen: composes hooks + components
```

Rules of thumb
- Pages never call `axios` or `useEffect` for data. They use a hook from `features/*/hooks`.
- Anything shown to the user comes from the API or is hidden. No fallback or demo data in the UI.
- Colors come from `--color-primary-*` in `index.css`. Never hardcode `indigo-*` or hex.
- Filters live in the URL (`/jobs?q=java&workMode=REMOTE&page=1`), so links are shareable.
