# ADR 0013: Generic chunking and embeddings at upload

- **Status:** Accepted
- **Date:** 2026-11-24
- **Follows from:** block 4 of the MVP plan; [ADR 0009](0009-ai-sdk-for-the-chat-agent.md) (AI SDK), [ADR 0012](0012-server-code-structure.md) (code structure)

## Context

Block 4 turns the text of an uploaded PDF into rows of `app_hidden.document_chunks`: pieces of text with their embedding, which the chat search (block 5) compares with the question.

The first plan was written with the PDFs of 1177 in mind: check whether a journal export holds several dated notes and, if so, split by note. Doky must work with any medical document the user has (letters, lab reports, discharge summaries, exports from other regions or countries), so the chunking cannot depend on the layout of one provider.

Other facts:

- `uploadDocument` already extracts the text to check it (`assertHasText`) and throws it away.
- The embedding model runs in Ollama, on CPU on the development machine: embedding a document can take seconds.
- pdf.js with `mergePages: true` loses the page boundaries; with `mergePages: false` it returns one string per page.
- pdf.js does not always produce blank lines between paragraphs: it depends on how the PDF was generated.
- The default embedding model, `bge-m3`, is multilingual (Swedish, English, ...), has 1024 dimensions and needs no prefix for queries or documents.

## Decision

### Generic chunking

1. **Text per page.** `lib/pdf.ts` extracts one string per page (`mergePages: false`). The upload checks (`unreadable`, `no_text`) work on the joined pages, and the extracted pages are returned instead of thrown away.
2. **Recursive split.** The pages are joined, each page's start offset is kept, and the text is split by the most structural separator that gives pieces small enough: blank line (paragraph), then line break, then end of sentence, then space, then a hard cut. Pieces are merged back up to **about 1000 characters**. This is the "recursive character splitter" and needs no knowledge of the layout.
3. **Overlap** of **about 150 characters** between consecutive chunks, so a sentence at a boundary is in both.
4. **Page number:** each chunk stores the page where it starts (`page_number`), for the citations. A chunk may continue on the next page.
5. **Contextual header**, the same for every kind of document, prepended to each chunk:

   ```
   Document: <title> (uploaded <YYYY-MM-DD>)
   Document header: <first ~300 characters of the document>
   ---
   <chunk text>
   ```

   Most medical documents start with the clinic, the patient and the date, so a chunk keeps that context even when it is pages away. The header is part of the embedding input and is stored in `content`, so the search returns it as is. The date is the upload date and says so ("uploaded"), as decided in block 3.

### Embeddings

- `rag/embeddings.ts` wraps the AI SDK: `embedMany` with `@ai-sdk/openai-compatible` pointed at Ollama, configured by `OLLAMA_URL` and `OLLAMA_EMBED_MODEL` (default `bge-m3`). It checks that each vector has 1024 dimensions, the size of the column, and throws a clear error otherwise (wrong model in `.env`).
- **Outside the transaction.** The order in `uploadDocument` is: checks and text extraction → duplicate check → chunking → embeddings → one transaction with the source, the `DocumentReference`, the `Binary` and the chunks. No database connection is held while Ollama works.
- **A failed embedding fails the upload.** Nothing is written; the user retries. A document without chunks would be invisible to the chat, and a retry job is not worth it in the MVP. The error is not a `DocumentError` (the file is fine): it passes through as an internal error until the unified error handler.

### Where the code goes ([ADR 0012](0012-server-code-structure.md))

| File | Contains |
|---|---|
| `lib/pdf.ts` | `extractPdfPages` (one string per page) |
| `lib/text-splitter.ts` | the generic recursive split with overlap: pure text, no domain |
| `rag/embeddings.ts` | `embedTexts`: AI SDK + Ollama, dimension check |
| `rag/rag.service.ts` | `buildDocumentChunks`: pages → chunks with header and page number → embeddings |
| `rag/rag.repository.ts` | `createDocumentChunks`: one bulk insert, the pgvector literal through `sql` |

`documents.service.ts` calls `rag/` (one way: `documents` → `rag`). The search of block 5 goes in `rag/` too.

### Database

`app_hidden.document_chunks` gets `page_number INTEGER NOT NULL CHECK (page_number >= 1)`, in `000001.sql` (one migration until the first release).

## Alternatives considered

- **Split by note for 1177 journal exports.** The first plan. Rejected: it works for one provider's layout and breaks or does nothing on the others; every new source would need its own parser.
- **Fixed-size chunks only** (every N characters). Simplest and generic, rejected: it cuts sentences and paragraphs at random, while the recursive split cuts there only as a last resort.
- **One chunk per page.** Rejected: pages vary from a few lines to dense tables, so the size of a chunk would vary too much for good retrieval; a paragraph crossing pages would be split.
- **Splitting each page on its own** (chunks never cross pages). Rejected: a paragraph that continues on the next page would be cut. Storing the start page is enough for a citation.
- **Semantic chunking** (split where the embedding of consecutive sentences changes). Rejected for the MVP: it embeds every sentence, which on CPU makes the upload much slower, for a gain that is not proven on short medical documents.
- **Contextual retrieval with an LLM** (the model writes one or two sentences of context per chunk, e.g. "note of 2024-03-12, cardiology"). The best generic answer to documents with several dated notes. Rejected for now: one LLM call per chunk on CPU makes the upload take minutes. Candidate after the MVP, possibly as a background job.
- **A library splitter** (LangChain `RecursiveCharacterTextSplitter`). Rejected: the algorithm is a few dozen lines, and the library would bring LangChain's dependencies for one function (ADR 0009). We need the page offsets too.
- **Embeddings inside the transaction.** Simpler code, rejected: a connection and its locks stay open for seconds while Ollama works.
- **Upload succeeds, embeddings later or on retry** (a status on the document). More robust when Ollama is down, rejected for the MVP: it needs a job, a status and a way to show it. Revisit with the background job above.
- **The header without the document's first characters** (title and date only). Rejected: the title is the file name, often meaningless ("journal-export (3).pdf"); the first lines usually say what the document is.

## Consequences

- Any PDF with a text layer is chunked the same way; no provider-specific code.
- A chunk far from the start of a document with several dated notes may not carry its note's date. Overlap and the date often being in the paragraph itself help; contextual retrieval is the way out.
- Changing the chunk size, overlap or header means re-chunking every document: possible because the original is stored (ADR 0011).
- The upload depends on Ollama being up, and takes as long as the embeddings.
- `lib/` stays domain-free: the splitter knows nothing about documents. The embedding client is in `rag/`, not `lib/`, because its dimension check copies the size of the `document_chunks.embedding` column: it changes with the table. The Ollama provider itself, shared with the chat, can go to `lib/` in block 5.

## Tasks

- Block 4 of the MVP plan: the files above, `page_number` in `000001.sql`, `OLLAMA_URL` and `OLLAMA_EMBED_MODEL` in `env.ts`, `.env.example` and `.env`.
- After the MVP: contextual retrieval, possibly with a background job and a document status.
