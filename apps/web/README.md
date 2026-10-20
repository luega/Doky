# apps/web

React frontend of Doky (TypeScript + Vite). Talks only to `apps/server`.
The same app runs in the desktop browser and on paired phones/laptops, where it can be installed as a PWA.

## Structure

```
index.html
vite.config.ts      Dev proxy for /api, PWA plugin
src/
├── main.tsx        Entry point
├── app/            App shell, routing, layout, theme, i18n
├── components/     Reusable UI components (shadcn/ui)
├── services/       API client and event stream helpers
└── features/
    ├── upload/     Import files with progress
    ├── archive/    Browse and search documents
    ├── explain/    LLM explanation of a document
    ├── chat/       RAG chat with your files
    ├── body-map/   Interactive body map
    ├── devices/    Pair and manage phones/laptops
    └── settings/   Models, paths, privacy, language
public/
├── manifest icons
└── assets/body-map/  SVG body illustrations
```

## Commands

| Command | What it does |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Dev server on `localhost:5173`, proxying `/api` to `127.0.0.1:4321` |
| `pnpm build` | Type-check and build into `dist/` (served by FastAPI in production) |
| `pnpm lint` | Lint (ESLint) |
| `pnpm typecheck` | Type-check only |
| `pnpm gen:api` | Regenerate `src/services/api-types.ts` from the server's OpenAPI schema |

TypeScript is pinned to 6.0 until typescript-eslint and openapi-typescript support TypeScript 7.

## PWA

`vite-plugin-pwa` generates the manifest and a service worker that caches **only the app shell**,
never API responses or documents. Installing requires HTTPS or `localhost` (see ADR 0008).

## Main screens

1. **Home** – recent documents, quick upload, LLM status.
2. **Archive** – list/grid, filters, timeline.
3. **Document** – viewer + "Explain" panel + "Ask about this document".
4. **Chat** – conversations across all files.
5. **Body map** – body with clickable regions.
6. **Settings** – including Devices.
