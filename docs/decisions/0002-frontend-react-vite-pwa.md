# 0002 – Frontend: React + Vite, installable as a PWA

Status: accepted

## Context

The UI is used from the desktop browser and from phones/laptops on the home network.
It is a client-side app talking to the Python API; there is no need for server-side rendering, SEO or API routes.

Candidates considered: Next.js, React + Vite, Angular.

- **Next.js** – its main features (SSR, server components, API routes) are unused when Python is the server. Static export works but fights the framework and adds a second server in development.
- **Angular** – solid and has built-in PWA support, but heavier and with a smaller ecosystem of LLM/chat UI components.
- **React + Vite** – plain static build that FastAPI can serve; best ecosystem for chat UIs (assistant-ui, react-markdown), PDF viewing (react-pdf) and interactive SVG (body map).

## Decision

- React + TypeScript, built with Vite
- TanStack Router (routing) and TanStack Query (server state)
- Tailwind CSS + shadcn/ui
- `vite-plugin-pwa` for manifest and service worker
- pnpm as package manager

## Consequences

- `pnpm build` produces `apps/web/dist/`, served by FastAPI in production.
- In development Vite proxies `/api` to the Python server.
- A PWA requires a secure context (HTTPS or `localhost`); see ADR 0008.
