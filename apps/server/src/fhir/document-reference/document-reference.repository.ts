import { sql, type Kysely } from "kysely";
import type { DocumentReference } from "fhir/r4.js";
import type { DB } from "../../db/index.js";

export async function findDocumentReferenceByHash(
  db: Kysely<DB>,
  memberId: string,
  hash: string,
): Promise<DocumentReference | undefined> {
  const row = await db
    .selectFrom("appPublic.fhirResources")
    .select("resource")
    .where("memberId", "=", memberId)
    .where("resourceType", "=", "DocumentReference")
    .where(sql<boolean>`resource @> ${JSON.stringify({ content: [{ attachment: { hash } }] })}::jsonb`)
    .executeTakeFirst();
  return row?.resource as DocumentReference | undefined;
}
