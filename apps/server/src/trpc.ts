import Router from "@koa/router";
import { initTRPC } from "@trpc/server";
import { nodeHTTPRequestHandler } from "@trpc/server/adapters/node-http";

const trpc = initTRPC.create();
export const trpcRouter = trpc.router({});
export const koaTrpcAdapter = new Router();

koaTrpcAdapter.all("/trpc/:path", async (ctx) => {
  ctx.respond = false;
  await nodeHTTPRequestHandler({
    router: trpcRouter,
    req: ctx.req,
    res: ctx.res,
    path: ctx.params.path,
    onError: ({ error, path }) => {
      if (error.code === "INTERNAL_SERVER_ERROR") {
        console.error(`tRPC error on ${path ?? "unknown path"}:`, error);
      }
    },
  });
});
