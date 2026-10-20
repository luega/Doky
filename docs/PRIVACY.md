# Privacy & Security

Health data is among the most sensitive personal data. Doky is designed so it **never leaves your own devices**.

## Rules the code must follow

- By default the server is reachable only from the hub itself (`127.0.0.1`).
- LAN access is **opt-in**, always over HTTPS, and every request from another device must carry a valid device token.
- Pairing and revoking devices is allowed only from a localhost session on the hub.
- No telemetry, analytics or crash reporting to third parties.
- No remote LLM APIs by default. Any future opt-in remote provider must be explicit, off by default, and clearly labelled in the UI.
- `data/` and `models/` are excluded from version control.
- Logs must never contain document content or personal identifiers.

## LAN access risks and mitigations

| Risk | Mitigation |
|---|---|
| Someone else on the Wi-Fi (guests, compromised IoT device) opens Doky | Device tokens required for every non-localhost request; pairing only from the hub |
| Traffic sniffed on the local network | HTTPS only (Caddy internal CA, mkcert or Tailscale) |
| Lost or stolen phone | Revoke the device in Settings → Devices; app lock (planned) |
| Exposure to the internet | Never forward router ports; use Tailscale for remote access |
| Pairing code intercepted | Pairing tokens are single-use and expire after a few minutes |
| Health data cached on clients | Service worker caches only the app shell, never API responses or documents |

## Planned protections

- **Encryption at rest** – optional passphrase-based encryption of the `data/` directory (database + files).
- **App lock** – passphrase required to open the UI.
- **Export & delete** – the user can export everything or wipe all data in one action.
- **Prompt safety** – document text is treated as data, never as instructions, when passed to the LLM.

## Medical disclaimer

Doky helps *understand* documents. It is not a medical device and does not provide diagnoses.
The UI must show this disclaimer wherever LLM output is displayed.
