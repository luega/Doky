import { getCurrentMember } from "../auth/current-member.js";
import { db } from "../db/index.js";

export async function createContext() {
  const member = await getCurrentMember(db);
  return { db, member };
}

export type TrpcContext = Awaited<ReturnType<typeof createContext>>;
