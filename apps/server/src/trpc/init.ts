import { initTRPC } from "@trpc/server";
import { env } from "../env.js";
import type { TrpcContext } from "./context.js";

export const trpc = initTRPC.context<TrpcContext>().create({ isDev: env.isDevelopment });

export const publicProcedure = trpc.procedure;
export const procedure = trpc.procedure;
