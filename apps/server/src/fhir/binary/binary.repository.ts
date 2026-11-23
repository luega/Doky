import type { Insertable, Kysely, Selectable } from "kysely";
import type { AppHiddenBinaries, DB } from "../../db/index.js";

export async function createBinary(
  trx: Kysely<DB>,
  binary: Insertable<AppHiddenBinaries>,
): Promise<Omit<Selectable<AppHiddenBinaries>, "data">> {
  return trx
    .insertInto("appHidden.binaries")
    .values(binary)
    .returning(["id", "memberId", "fhirResourceId", "contentType", "createdAt"])
    .executeTakeFirstOrThrow();
}

export async function findBinaryById(
  db: Kysely<DB>,
  memberId: string,
  id: string,
): Promise<Selectable<AppHiddenBinaries> | undefined> {
  return db
    .selectFrom("appHidden.binaries")
    .selectAll()
    .where("id", "=", id)
    .where("memberId", "=", memberId)
    .executeTakeFirst();
}
