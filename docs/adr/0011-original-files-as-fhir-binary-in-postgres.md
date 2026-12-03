# ADR 0011: Original files as FHIR `Binary` rows in Postgres

- **Status:** Accepted
- **Date:** 2026-11-17
- **Follows from:** the MVP plan, block 3; [ADR 0010](0010-trpc-for-json-koa-for-raw-http.md) (upload and download endpoints)

## Context

In block 3 the user uploads a PDF. Doky keeps:

- a `DocumentReference` in `app_public.fhir_resources`: the metadata (title, date, size, hash), read by the document list (GraphQL) and by the chat search;
- the original file, unchanged, to open it from the list and from the chat citations, and to rebuild the chunks if the chunking or the embedding model changes.

Doky keeps its own copy of the file. The browser sends only the bytes and the name, never the path on the user's computer, and the user may move or delete the original anyway. Doky must be self-contained: its data, not the user's folders, is what gets backed up or moved to another machine.

The question was where to store the bytes. Expected volume: a person with 50 to 500 documents of about 300 KB, so 15 to 150 MB; a family a few hundred MB.

What FHIR R4 says:

- `DocumentReference` is "a reference to a document of any kind": the metadata used to find and manage the document. The document itself can be elsewhere, "stored in the FHIR Binary Resource" or on another system.
- `Binary` holds "the data of a single raw artifact as digital content accessible in its native format". It has no metadata and cannot be searched; it is "generally used as the target in the Attachment data type". `GET Binary/[id]` returns the raw file unless FHIR JSON is explicitly requested. `Binary.securityContext` points to a resource, such as the `DocumentReference`, whose access rules apply to the binary.
- `Attachment` carries the content either inline (`data`, base64) or by `url`, which may be relative ("interpreted in the same way as a resource reference"). `size` and `hash` (SHA-1, base64) are computed on the raw bytes.
- So the usual layout is `DocumentReference.content[0].attachment.url = "Binary/<id>"`, as in IHE MHD. Servers such as HAPI FHIR store large binaries outside the resource JSON.

## Decision

Store the bytes in Postgres, in **`app_hidden.binaries`**: a FHIR `Binary` stored as columns.

| Column | FHIR `Binary` |
|---|---|
| `id uuid` | `id`, the `<id>` in `Binary/<id>` |
| `content_type text` | `contentType` |
| `fhir_resource_id uuid` + `member_id uuid` | `securityContext`: foreign key to `fhir_resources (id, member_id)`, `ON DELETE CASCADE` |
| `data bytea` | `data`, as raw bytes instead of base64 |

- The `DocumentReference` keeps only metadata, with `attachment.url = "Binary/<id>"` (relative, FHIR style), plus `contentType`, `size`, `hash`, `title`.
- The binary has its own id. A `DocumentReference` can have several contents (`1..*`), so several binaries can point to it.
- The upload writes the `document_upload` source (if missing), the `DocumentReference` and the `Binary` in **one transaction**.
- The download is the Koa route **`GET ${API_PREFIX}/fhir/Binary/:id`**, which returns the raw bytes with their content type: the behaviour FHIR defines for `Binary` read when FHIR JSON is not requested. With the base `${API_PREFIX}/fhir`, the relative URL `Binary/<id>` resolves to it. The route checks that the binary belongs to the current member. The FHIR read facade planned after the MVP will extend this route (FHIR JSON on request) instead of replacing it.
- Default column storage: Postgres stores large values out of line and compresses them only when it saves space. Many PDFs are already compressed inside (Flate streams, JPEG images) and stay as they are; others are not: two test PDFs shrank by about half. At this volume the space and the CPU are negligible either way, so the column has no storage option.

## Alternatives considered

- **Files on disk under a `DOCUMENTS_DIR` folder.** The first plan. Rejected:
  - the file and the row are written by two systems with no shared transaction, so the code must order the writes, delete the file when the transaction fails, and accept orphan files after a crash (plus `fsync` to survive a power loss);
  - `ON DELETE CASCADE` does not reach the disk: deleting a member or a document would leave health files the user believes deleted;
  - access control stays in our code, while the project wants it enforced by the database (row level security later);
  - two things to back up and move: the database and the folder, plus paths and permissions that differ between operating systems.
- **A blob storage container (S3-compatible, e.g. MinIO, Garage, SeaweedFS) with a Docker volume.** Rejected: it has the same problems as the disk (no shared transaction, orphans, no cascade, access control in code), plus one more service to run, configure, secure and back up. Its advantages do not apply: Doky promises that nothing leaves the machine, so S3 compatibility with the cloud is of little use, and presigned URLs would skip our member check.
- **Inline in the resource: `attachment.data` in base64 inside `fhir_resources.resource`.** Valid FHIR, rejected:
  - in GraphQL `resource` is a `JSON` scalar: a query can choose whether to fetch it, not which keys inside it. The document list needs the title and date, which are inside `resource`, so it would download every PDF;
  - Postgres reads a `jsonb` value as a whole: `resource ->> 'description'` loads the full value, so listing or searching 100 documents would read 100 files;
  - base64 adds a third to the size, and any change to the `DocumentReference` (e.g. the title, or later the clinical date) rewrites the file.
  - `attachment.data` stays useful for exports: a Patient Summary or a document `Bundle` can inline the bytes when it is built.
- **`Binary` as a row of `fhir_resources`** (`resource_type = 'Binary'`, base64 in the JSON). Closest to a generic FHIR store, rejected: base64 inside `jsonb`, and `allFhirResources` without a type filter would return the files through GraphQL.
- **No compression (`STORAGE EXTERNAL`).** Considered on the assumption that PDFs are already compressed. A test showed this is not always true (about half the size saved on some PDFs, nothing on others, which Postgres then stores unchanged), so the default is simpler and never worse.
- **Postgres large objects (`lo_*`).** Rejected: they are not deleted by cascade and need their own cleanup and permissions.
- **No copy, only the extracted text.** Rejected: the original could not be opened from the citations, the chunks could not be rebuilt, and the `DocumentReference` would have no content.

## Consequences

- The upload is atomic: either the source, the document and the file are all saved, or nothing is. No cleanup code, no orphan files, no `fsync`.
- Deleting a document or a member deletes its files by cascade.
- When row level security comes, the same policies protect the files: the binary has `member_id`, and its access follows `fhir_resource_id`.
- One backup (`pg_dump`) holds everything. The database grows with the files: fine at the expected volume, and backups become heavier in proportion.
- The download reads the whole `bytea` into server memory (the `pg` driver does not stream it): fine for files of a few MB.
- `attachment.url` contains no host, port or `API_PREFIX`, so it does not go stale if they change.
- No `DOCUMENTS_DIR` setting.
- **Way out:** if files ever become large or many, a script can move the bytes from `binaries` to disk or object storage. The `DocumentReference` does not change, because `Binary/<id>` stays the same and only the route reads from somewhere else.

## Tasks

- ✅ `app_hidden.binaries` in `db/migrations/committed/000001.sql`, documented in the database structure notes.
- Block 3 of the MVP plan: insert the `Binary` in the upload transaction; the Koa route `GET ${API_PREFIX}/fhir/Binary/:id`.
