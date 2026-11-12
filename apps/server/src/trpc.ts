import { initTRPC } from "@trpc/server";
import { createKoaMiddleware } from "trpc-koa-adapter";
import { env } from "./env.js";

const trpc = initTRPC.create();
export const trpcRouter = trpc.router({});
export type TrpcRouter = typeof trpcRouter;

export const koaTrpcAdapter = createKoaMiddleware({
  router: trpcRouter,
  prefix: `${env.apiPrefix}/trpc` as `/${string}`,
  onError: ({ error, path }) => {
    if (error.code === "INTERNAL_SERVER_ERROR") {
      console.error(`tRPC error on ${path ?? "unknown path"}:`, error);
    }
  },
});
