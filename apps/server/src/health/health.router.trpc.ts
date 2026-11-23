import { sql } from "kysely";
import { publicProcedure, trpc } from "../trpc/init.js";

export const healthTrpcRouter = trpc.router({
  check: publicProcedure.query(async ({ ctx }) => {
    await sql`select 1`.execute(ctx.db);
    return { status: "ok" as const, database: "ok" as const };
  }),
});
