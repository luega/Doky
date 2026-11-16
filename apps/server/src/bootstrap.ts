import { sql, type Kysely } from "kysely";
import type { DB } from "./db/index.js";

const BOOTSTRAP_ORGANIZATION_NAME = "Personal";
const BOOTSTRAP_MEMBER_NAME = "Me";

export async function bootstrap(db: Kysely<DB>): Promise<void> {
  await db.transaction().execute(async (trx) => {
    await sql`select pg_advisory_xact_lock(hashtext('doky.bootstrap'))`.execute(trx);

    const organization = await trx
      .selectFrom("appHidden.organizations")
      .select("id")
      .limit(1)
      .executeTakeFirst();
    if (organization) {
      return;
    }

    const { id: organizationId } = await trx
      .insertInto("appHidden.organizations")
      .values({ name: BOOTSTRAP_ORGANIZATION_NAME })
      .returning("id")
      .executeTakeFirstOrThrow();

    await trx
      .insertInto("appPublic.members")
      .values({
        organizationId,
        displayName: BOOTSTRAP_MEMBER_NAME,
        role: "admin",
      })
      .execute();

    console.log(`Bootstrap: created organization "${BOOTSTRAP_ORGANIZATION_NAME}" with an admin member`);
  });
}
