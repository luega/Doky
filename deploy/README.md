# deploy

Running Doky on the desktop hub (see ADR 0008).

## Files

- `compose.yaml` – `doky` (FastAPI + built web app), `caddy` (HTTPS), optional `ollama`
- `Caddyfile` – reverse proxy with `tls internal`
- `Dockerfile` – multi-stage image: builds the web app with pnpm, then installs the server with uv
- `../.dockerignore` – keeps `.venv`, `node_modules`, `data/` and `models/` out of the build context

## Start

```bash
cd deploy
docker compose up -d --build
```

Then open `https://localhost` on the desktop. The browser warns about the certificate until you trust Caddy's root
certificate (see below).

Documents and the database live in the repository's `data/` folder (bind-mounted to `/data`).

## Configuration

Set these in the shell or in `deploy/.env`:

| Variable | Meaning | Default |
|---|---|---|
| `DOKY_LLM_BASE_URL` | Where the LLM runtime is | `http://host.docker.internal:11434` |
| `DOKY_LLM_MODEL` | Chat model name, e.g. `qwen2.5:7b` | not set |
| `DOKY_HOSTS` | Names/IPs Caddy serves, e.g. `localhost, 192.168.1.20` | `localhost` |

## Where Ollama runs

| Setup | How |
|---|---|
| Windows / macOS (recommended) | Install Ollama natively. The container reaches it at `host.docker.internal:11434` (the default). |
| Linux, Ollama on host | Ollama listens only on `127.0.0.1` by default; set `OLLAMA_HOST=0.0.0.0` in its service so the container can reach it. |
| Linux + NVIDIA GPU, Ollama in Docker | Install the NVIDIA Container Toolkit, run `docker compose --profile ollama up -d` and set `DOKY_LLM_BASE_URL=http://ollama:11434`. |

## Trusting the certificate

Copy Caddy's root certificate out of the container and install it on each device:

```bash
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./doky-root.crt
```

- **Desktop/laptop** – import into the system or browser trust store
- **Android** – Settings → Security → Encryption & credentials → Install a certificate → CA certificate
- **iPhone** – AirDrop/email the file, install the profile, then enable it in Settings → General → About → Certificate Trust Settings

## LAN access (phone, laptop)

> **Not enabled yet.** Device pairing (`apps/server/src/doky/auth`) is not implemented, so the Caddy ports are bound to
> `127.0.0.1` only. Opening them to the LAN now would expose your documents to anyone on the network.

Once pairing is implemented:

1. Set `DOKY_HOSTS` to include the desktop's LAN IP or hostname, and bind the Caddy ports to all interfaces in `compose.yaml`.
2. Trust the certificate on each client (above), or use **Tailscale** instead: enable HTTPS certificates in the Tailscale
   admin console and open `https://<desktop>.<tailnet>.ts.net`. Nothing to install on clients besides Tailscale, and it also
   works away from home.
3. Pair each device from Settings → Devices on the desktop.

Never forward router ports to Doky.
