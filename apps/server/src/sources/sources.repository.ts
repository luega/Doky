import { sql, type Kysely, type Selectable } from "kysely";
import type { AppPublicSourceKind, AppPublicSources, DB } from "../db/index.js";

export type Source = Selectable<AppPublicSources>;
export type SingletonSourceKind = Extract<AppPublicSourceKind, "document_upload" | "agent">;

export async function findSingletonSourceByKind(
  db: Kysely<DB>,
  memberId: string,
  kind: SingletonSourceKind,
): Promise<Source | undefined> {
  return db
    .selectFrom("appPublic.sources")
    .selectAll()
    .where("memberId", "=", memberId)
    .where("kind", "=", kind)
    .executeTakeFirst();
}

export async function createSingletonSource(
  trx: Kysely<DB>,
  memberId: string,
  kind: SingletonSourceKind,
  name: string,
): Promise<Source | undefined> {
  return trx
    .insertInto("appPublic.sources")
    .values({ memberId, kind, name })
    .onConflict((oc) =>
      oc.columns(["memberId", "kind"]).where(sql<boolean>`kind IN ('document_upload', 'agent')`).doNothing(),
    )
    .returningAll()
    .executeTakeFirst();
}
