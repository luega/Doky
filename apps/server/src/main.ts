import Router from "@koa/router";
import Koa from "koa";

const HOST = "127.0.0.1";
const PORT = 4321;

const router = new Router({ prefix: "/api" });

router.get("/health", (ctx) => {
  ctx.body = { status: "ok" };
});

router.get("/greeting", (ctx) => {
  ctx.body = { message: "Buongiorno Luca" };
});

const app = new Koa();
app.use(router.routes());
app.use(router.allowedMethods());

app.listen(PORT, HOST, () => {
  console.log(`API listening on http://${HOST}:${PORT}`);
});
