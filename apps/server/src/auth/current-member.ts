import type { Kysely, Selectable } from "kysely";
import type { AppPublicMembers, DB } from "../db/index.js";

export type CurrentMember = Pick<Selectable<AppPublicMembers>, "id" | "organizationId" | "role">;

export async function getCurrentMember(db: Kysely<DB>): Promise<CurrentMember> {
  const member = await db
    .selectFrom("appPublic.members")
    .select(["id", "organizationId", "role"])
    .where("role", "=", "admin")
    .orderBy("createdAt")
    .orderBy("id")
    .limit(1)
    .executeTakeFirst();

  if (!member) {
    throw new Error("No admin member found: did bootstrap run?");
  }

  return member;
}
