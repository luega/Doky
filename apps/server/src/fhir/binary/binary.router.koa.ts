import Router from "@koa/router";
import { z } from "zod";
import { getCurrentMember } from "../../auth/current-member.js";
import { db } from "../../db/index.js";
import { findBinaryById } from "./binary.repository.js";

export const binaryKoaRouter = new Router();

binaryKoaRouter.get("/Binary/:id", async (ctx) => {
  const id = z.uuid().safeParse(ctx.params.id);
  if (!id.success) {
    ctx.status = 404;
    return;
  }

  const member = await getCurrentMember(db);
  const binary = await findBinaryById(db, member.id, id.data);
  if (!binary) {
    ctx.status = 404;
    return;
  }

  ctx.type = binary.contentType;
  ctx.set("Content-Disposition", "inline");
  ctx.set("X-Content-Type-Options", "nosniff");
  ctx.body = binary.data;
});
