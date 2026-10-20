# Build context: repository root (see compose.yaml).

# --- web: build the React app ---
FROM node:24-slim AS web
WORKDIR /web
RUN corepack enable
COPY apps/web/package.json apps/web/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY apps/web/ ./
RUN pnpm build

# --- server: Python app serving the API and the built web app ---
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:0.13 /uv /bin/uv
WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY apps/server/pyproject.toml apps/server/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY apps/server/ ./
RUN uv sync --frozen --no-dev
COPY --from=web /web/dist /app/web

ENV PATH="/app/.venv/bin:$PATH" \
    DOKY_SERVER__HOST=0.0.0.0 \
    DOKY_PATHS__DATA=/data \
    DOKY_PATHS__MODELS=/models \
    DOKY_PATHS__WEB_DIST=/app/web
EXPOSE 4321
CMD ["doky"]
