# 0008 – Deployment: desktop hub, browser/PWA clients

Status: accepted

## Context

The LLM and all data must stay on the user's own hardware. The user wants to use Doky from the desktop
itself and from other devices at home (phone, laptop) without building native apps.

Browsers only enable service workers – and therefore PWA install – in a secure context:
`http://localhost` qualifies, `http://192.168.x.x` does not. LAN clients therefore need HTTPS with a certificate they trust.

## Decision

- **Hub** – the desktop runs Docker Compose:
  - `doky` – FastAPI server, also serving the built React app
  - `caddy` – reverse proxy terminating HTTPS (`tls internal` by default)
  - Ollama – natively on the host (default; best GPU access on Windows/macOS, reached via `host.docker.internal`) or as a container on Linux + NVIDIA
- **Clients** – desktop browser, laptop, phone, tablet. All use the same React app and can install it as a PWA.
- **HTTPS options** – Caddy internal CA (trust the root certificate once per client), mkcert, or Tailscale HTTPS (publicly trusted name, nothing to install, also enables private remote access).
- **Device pairing** – the desktop shows a QR code, a short code and a copyable link, all carrying a one-time pairing token. A paired device receives its own revocable device token. Only a session from `localhost` on the hub can pair or revoke devices.
- **No desktop wrapper** (Electron/Tauri) for now; can be added later around the same web app.

## Consequences

- LAN access is opt-in; by default the server is reachable only from the hub itself.
- Every LAN request needs a valid device token.
- Clients do not work when the hub is off or asleep.
- Router port forwarding is never required or recommended; remote access goes through Tailscale.
