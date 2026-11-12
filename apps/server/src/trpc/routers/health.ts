import { sql } from "kysely";
import { trpc } from "../init.js";

export const healthRouter = trpc.router({
  check: trpc.procedure.query(async ({ ctx }) => {
    await sql`select 1`.execute(ctx.db);
    return { status: "ok" as const, database: "ok" as const };
  }),
});
