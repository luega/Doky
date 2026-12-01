import { sql, type Insertable, type Kysely, type Selectable } from "kysely";
import type { AppHiddenDocumentChunks, DB } from "../db/index.js";

export type NewDocumentChunk = Omit<Insertable<AppHiddenDocumentChunks>, "embedding"> & { embedding: number[] };

export async function createDocumentChunks(
  db: Kysely<DB>,
  chunks: NewDocumentChunk[],
): Promise<Omit<Selectable<AppHiddenDocumentChunks>, "embedding">[]> {
  return db
    .insertInto("appHidden.documentChunks")
    .values(
      chunks.map((chunk) => ({
        ...chunk,
        embedding: sql<string>`${JSON.stringify(chunk.embedding)}::vector`,
      })),
    )
    .returning(["id", "memberId", "fhirResourceId", "chunkIndex", "pageNumber", "content", "createdAt"])
    .execute();
}
