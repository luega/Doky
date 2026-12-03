import type { UIMessage } from "ai";

export interface ChatSource {
  documentId: string;
  title: string;
  uploadedAt: string;
  pageNumber: number;
  url: string;
}

export type ChatMessage = UIMessage<never, { source: ChatSource }>;
