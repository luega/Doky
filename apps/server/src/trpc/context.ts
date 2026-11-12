import { db } from "../db/index.js";

export function createContext() {
  return { db };
}

export type TrpcContext = Awaited<ReturnType<typeof createContext>>;
