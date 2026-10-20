# deploy

Running Doky on the desktop hub (see ADR 0008).

## Files

- `compose.yaml` – `doky` (FastAPI + built web app) and `caddy` (HTTPS)
- `Caddyfile` – reverse proxy with `tls internal`
- `../apps/server/Dockerfile` – multi-stage image: builds the web app, then installs the server

## Start

```bash
cd deploy
docker compose up -d --build
```

Then open `https://localhost` on the desktop.

## Where Ollama runs

| Setup | How |
|---|---|
| Windows / macOS (recommended) | Install Ollama natively; the container reaches it at `http://host.docker.internal:11434` (default in `compose.yaml`) |
| Linux + NVIDIA GPU | Install the NVIDIA Container Toolkit and enable the `ollama` service profile: `docker compose --profile ollama up -d`, then set `DOKY_LLM__BASE_URL=http://ollama:11434` |
| Linux, Ollama on host | Works with `host.docker.internal` thanks to the `host-gateway` mapping in `compose.yaml` |

## LAN access (phone, laptop)

1. Set `DOKY_SERVER__LAN_ENABLED=true` in `compose.yaml`.
2. Choose how clients get a trusted HTTPS certificate:
   - **Caddy internal CA** (default) – copy Caddy's root certificate from the `caddy_data` volume
     (`/data/caddy/pki/authorities/local/root.crt`) and install it once on each client device.
     Open `https://<desktop-hostname-or-ip>`.
   - **mkcert** – generate a certificate for your desktop's hostname/IP, mount it into Caddy, install mkcert's root on clients.
   - **Tailscale** – install Tailscale on the desktop and the clients, enable HTTPS certificates in the admin console,
     and open `https://<desktop>.<tailnet>.ts.net`. Nothing to install on clients besides Tailscale; also works away from home.
3. Pair each device from Settings → Devices on the desktop.

Never forward router ports to Doky.
