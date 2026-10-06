# Privacy & Security

Health data is among the most sensitive personal data. Doky is designed so it **never leaves the device**.

## Rules the code must follow

- The server listens only on `127.0.0.1`.
- No telemetry, analytics or crash reporting to third parties.
- No remote LLM APIs by default. Any future opt-in remote provider must be explicit, off by default, and clearly labelled in the UI.
- `data/` and `models/` are excluded from version control.
- Logs must never contain document content or personal identifiers.

## Planned protections

- **Encryption at rest** – optional passphrase-based encryption of the `data/` directory (database + files).
- **App lock** – passphrase required to open the UI.
- **Export & delete** – the user can export everything or wipe all data in one action.
- **Prompt safety** – document text is treated as data, never as instructions, when passed to the LLM.

## Medical disclaimer

Doky helps *understand* documents. It is not a medical device and does not provide diagnoses.
The UI must show this disclaimer wherever LLM output is displayed.
