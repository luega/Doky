import Router from "@koa/router";
import { pipeUIMessageStreamToResponse, safeValidateUIMessages } from "ai";
import { getCurrentMember } from "../auth/current-member.js";
import { db } from "../db/index.js";
import { streamChatAnswer } from "./chat.service.js";
import type { ChatMessage } from "./chat.types.js";

const KEEP_ALIVE_MS = 10_000;
export const chatKoaRouter = new Router();

chatKoaRouter.post("/chat", async (ctx) => {
  const messages = await safeValidateUIMessages<ChatMessage>({
    messages: (ctx.request.body as { messages?: unknown }).messages,
  });
  if (!messages.success) {
    ctx.status = 400;
    ctx.body = { error: "Invalid chat request." };
    return;
  }

  const member = await getCurrentMember(db);
  ctx.respond = false;
  await pipeUIMessageStreamToResponse({
    response: ctx.res,
    stream: streamChatAnswer(db, member, messages.data),
    keepAliveMs: KEEP_ALIVE_MS,
  });
});
