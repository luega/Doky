import { createKoaMiddleware } from "trpc-koa-adapter";
import { env } from "../env.js";
import { createContext } from "./context.js";
import { trpcRouter } from "./router.js";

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
