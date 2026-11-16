import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { TrpcRouter } from "@doky/server/trpc";
import { queryClient } from "@/lib/query-client";
import { trpcClient } from "@/lib/trpc/trpc-client";

export const trpc = createTRPCOptionsProxy<TrpcRouter>({
  client: trpcClient,
  queryClient,
});
