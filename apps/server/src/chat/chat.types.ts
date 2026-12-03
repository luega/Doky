import type { UIMessage } from "ai";

export interface ChatSource {
  documentId: string;
  title: string;
  uploadedOn: string;
  pageNumber: number;
  url: string;
  excerpt: string;
}

export type ChatMessage = UIMessage<never, { source: ChatSource }>;
