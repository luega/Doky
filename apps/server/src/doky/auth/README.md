# auth

Device pairing and authentication for LAN clients (see ADR 0008).

## Rules

- Requests from `127.0.0.1` on the hub are trusted (the desktop user).
- Every other request must carry `Authorization: Bearer <device token>`.
- Only localhost sessions can create pairing tokens or revoke devices.

## Pairing flow

1. `POST /api/devices/pairing` (localhost only) → one-time pairing token, valid ~5 minutes, plus a short code and a URL.
2. The web UI shows it as a QR code, a short code (e.g. `482-913`) and a copyable link.
3. The new device calls `POST /api/devices/pair` with the token or code and a device name.
4. The server returns a long-lived device token; only its hash is stored.
5. `GET /api/devices` lists devices; `DELETE /api/devices/{id}` revokes one.

## Planned files

- `tokens.py` – generate and hash pairing/device tokens
- `middleware.py` – reject unauthenticated non-localhost requests
- `devices.py` – device repository and pairing logic

## Behind Caddy

In the container every request arrives from Caddy, not from the client. The "is this localhost?" check must use the
client address from `X-Forwarded-For`, trusted only when the request comes from the Caddy container.
