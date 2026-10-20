# features/devices

Pair phones and laptops with the hub (see ADR 0008 and `apps/server/src/doky/auth`).

## On the hub (localhost)

- **Pair a device** – shows a QR code, a short code (e.g. `482-913`) and a copyable link, with a countdown until it expires
- **Devices list** – name, platform, paired on, last seen, revoke button
- **LAN status** – whether LAN mode is on and which URL other devices should open

## On a new device

- `/pair?token=…` route opened from the QR code or link, or a form to type the short code
- Asks for a device name, stores the returned device token, then redirects home
- Hint to install the app ("Add to Home Screen" / "Install app")
