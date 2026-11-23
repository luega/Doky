import { createKoaMiddleware } from "trpc-koa-adapter";
import { MAX_UPLOAD_BYTES } from "../documents/documents.service.js";
import { env } from "../env.js";
import { createContext } from "./context.js";
import { trpcRouter } from "./router.js";

export const koaTrpcAdapter = createKoaMiddleware({
  router: trpcRouter,
  createContext,
  prefix: `${env.apiPrefix}/trpc` as `/${string}`,
  maxBodySize: MAX_UPLOAD_BYTES,
  onError: ({ error, path }) => {
    if (error.code === "INTERNAL_SERVER_ERROR") {
      console.error(`tRPC error on ${path ?? "unknown path"}:`, error);
    }
  },
});
