# data

**Local user data. Never commit anything in this folder except this README.**

Created at runtime:

```
data/
├── doky.db        SQLite metadata database
├── files/         Original documents (by content hash)
├── previews/      Thumbnails and page images
├── vectors/       Vector index (if not stored inside doky.db)
└── backups/       Optional local backups
```

May be encrypted at rest (see `docs/PRIVACY.md`).
