# To-do list — Next.js + tRPC

Small task manager built for the Artefact technical challenge. Next.js (App Router) + tRPC for type-safe API, React Query for fetching/cache, Zod for validation, Tailwind for UI. Data lives in memory (no DB), per the brief.

## Stack

-   Next.js 15
-   TypeScript
-   tRPC
-   @tanstack/react-query
-   Zod
-   Tailwind CSS

## Features

-   Task model: `{ id, title (required), description?, dateCreated }`

-   CRUD over tRPC: `listInfinite` (cursor), `getById`, `create`, `update`, `remove`

-   Server-Side Rendering on the list page (first page preloaded on the server)

-   Create/Edit form with functional components + hooks (client-side validation)

-   Error handling (Zod + `TRPCError`)

-   Delete from the list with per-row loading state

-   Infinite scroll using `useInfiniteQuery` + `IntersectionObserver`

## How it works

- Server (tRPC): `src/server/routers/task.ts` keeps an in-memory array and exposes the procedures above.

- List page (SSR + infinite): `src/app/page.tsx` fetches the first page on the server; `task-list` hydrates and loads more with `useInfiniteQuery`.

- Create/Edit: pages under `src/app/tasks`; `TaskForm` uses mutations and redirects back to `/` with `?msg=...` for a success alert.

## Run

Requires Node 18+.

```bash
# install
npm install

# dev
npm run dev
# open http://localhost:3000

# production build
npm run build
npm run start
```

## Notes

-   In dev, editing server files can reset the in-memory data.

- Seed size (for demoing scroll) is configurable in `routers/task.ts` (e.g., 50–100 items).
