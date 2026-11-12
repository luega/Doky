import { initTRPC } from "@trpc/server";
import { sql } from "kysely";
import { createKoaMiddleware } from "trpc-koa-adapter";
import { db } from "./db/index.js";
import { env } from "./env.js";

function createContext() {
  return { db };
}

type TrpcContext = Awaited<ReturnType<typeof createContext>>;

const trpc = initTRPC.context<TrpcContext>().create({ isDev: env.isDevelopment });

export const trpcRouter = trpc.router({
  health: trpc.procedure.query(async ({ ctx }) => {
    await sql`select 1`.execute(ctx.db);
    return { status: "ok" as const, database: "ok" as const };
  }),
});
export type TrpcRouter = typeof trpcRouter;

export const koaTrpcAdapter = createKoaMiddleware({
  router: trpcRouter,
  createContext,
  prefix: `${env.apiPrefix}/trpc` as `/${string}`,
  onError: ({ error, path }) => {
    if (error.code === "INTERNAL_SERVER_ERROR") {
      console.error(`tRPC error on ${path ?? "unknown path"}:`, error);
    }
  },
});
