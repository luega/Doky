import Router from "@koa/router";

export const greetingRouter = new Router();

greetingRouter.get("/greeting", (ctx) => {
  ctx.body = { message: "Buongiorno Luca" };
});
