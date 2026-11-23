import Router from "@koa/router";

export const healthKoaRouter = new Router();

healthKoaRouter.get("/health", (ctx) => {
  ctx.body = { status: "ok" };
});
