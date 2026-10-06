# apps/web

Frontend of Doky, served locally and talking only to `apps/server`.

## Structure

```
src/
├── app/            App shell, routing, layout, theme, i18n
├── components/     Reusable UI components
├── services/       API client and WebSocket client
└── features/
    ├── upload/     Import files with progress
    ├── archive/    Browse and search documents
    ├── explain/    LLM explanation of a document
    ├── chat/       RAG chat with your files
    ├── body-map/   Interactive body map
    └── settings/   Models, paths, privacy, language
public/
└── assets/body-map/  SVG body illustrations
```

## Main screens

1. **Home** – recent documents, quick upload, LLM status.
2. **Archive** – list/grid, filters, timeline.
3. **Document** – viewer + "Explain" panel + "Ask about this document".
4. **Chat** – conversations across all files.
5. **Body map** – body with clickable regions.
6. **Settings**.
