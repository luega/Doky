import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { procedure, trpc } from "../trpc/init.js";
import { DocumentError } from "./documents.errors.js";
import { uploadDocument } from "./documents.service.js";

export const documentsTrpcRouter = trpc.router({
  upload: procedure.input(z.instanceof(FormData)).mutation(async ({ ctx, input }) => {
    const file = input.get("file");
    if (!(file instanceof File)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "No file in the request." });
    }
    try {
      return await uploadDocument(ctx.db, ctx.member, file);
    } catch (error) {
      throw toTrpcError(error);
    }
  }),
});

function toTrpcError(error: unknown): unknown {
  if (!(error instanceof DocumentError)) return error;
  const code = error.code === "already_uploaded" ? "CONFLICT" : "BAD_REQUEST";
  return new TRPCError({ code, message: error.message, cause: error });
}
