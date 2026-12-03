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

export type DocumentChunkMatch = Pick<Selectable<AppHiddenDocumentChunks>, "id" | "fhirResourceId" | "pageNumber" | "content"> & {
  title: string;
  uploadedAt: string;
  binaryUrl: string;
};

export async function findSimilarDocumentChunks(
  db: Kysely<DB>,
  memberId: string,
  embedding: number[],
  limit: number,
): Promise<DocumentChunkMatch[]> {
  return db
    .selectFrom("appHidden.documentChunks as chunk")
    .innerJoin("appPublic.fhirResources as document", "document.id", "chunk.fhirResourceId")
    .select([
      "chunk.id",
      "chunk.fhirResourceId",
      "chunk.pageNumber",
      "chunk.content",
      sql<string>`document.resource ->> 'description'`.as("title"),
      sql<string>`document.resource ->> 'date'`.as("uploadedAt"),
      sql<string>`document.resource -> 'content' -> 0 -> 'attachment' ->> 'url'`.as("binaryUrl"),
    ])
    .where("chunk.memberId", "=", memberId)
    .orderBy(sql`chunk.embedding <=> ${JSON.stringify(embedding)}::vector`)
    .limit(limit)
    .execute();
}
