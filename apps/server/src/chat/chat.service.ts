import { convertToModelMessages, createUIMessageStream, streamText, toUIMessageStream, type ToolSet } from "ai";
import type { Kysely } from "kysely";
import type { CurrentMember } from "../auth/current-member.js";
import type { DB } from "../db/index.js";
import { env } from "../env.js";
import { ollama } from "../lib/ollama.js";
import type { DocumentChunkMatch } from "../rag/rag.repository.js";
import { searchDocumentChunks } from "../rag/rag.service.js";
import type { ChatMessage } from "./chat.types.js";

const SEARCH_RESULTS = 4;
const SEARCH_USER_MESSAGES = 3;
const INSTRUCTIONS = `You are Doky, an assistant that answers questions about the user's own health documents.

Rules:
- Answer only from the document excerpts below. If the answer is not in them, say that you did not find it in the user's documents.
- Answer in one to three full sentences.
- Do not cite sources, excerpt numbers or document names in brackets: the app shows the sources under your answer.
- Do not give diagnoses or medical advice. When the user asks what to do, suggest asking a doctor.
- Dates: take the date of a visit or test from the excerpt text. The "uploaded" date is when the user added the document to Doky, never the date of a visit or test. If the text has no date, say so. Write ambiguous dates (for example 03/04/2024) exactly as they are written.
- Answer in the language of the user's question.`;

export function streamChatAnswer(db: Kysely<DB>, member: CurrentMember, messages: ChatMessage[]) {
  return createUIMessageStream<ChatMessage>({
    originalMessages: messages,
    execute: async ({ writer }) => {
      const chunks = await searchDocumentChunks(db, member.id, searchQuery(messages), SEARCH_RESULTS);
      for (const chunk of chunks) {
        writer.write({
          type: "data-source",
          id: chunk.id,
          data: {
            documentId: chunk.fhirResourceId,
            title: chunk.title,
            uploadedAt: chunk.uploadedAt,
            pageNumber: chunk.pageNumber,
            url: `${env.apiPrefix}/fhir/${chunk.binaryUrl}#page=${chunk.pageNumber}`,
          },
        });
      }

      const result = streamText({
        model: ollama.chatModel(env.ollamaChatModel),
        instructions: `${INSTRUCTIONS}\n\n${formatExcerpts(chunks)}`,
        messages: await convertToModelMessages(messages),
      });
      writer.merge(toUIMessageStream<ToolSet, ChatMessage>({ stream: result.stream, onError: handleError }));
    },
    onError: handleError,
  });
}

function searchQuery(messages: ChatMessage[]): string {
  return messages
    .filter((message) => message.role === "user")
    .slice(-SEARCH_USER_MESSAGES)
    .flatMap((message) => message.parts.flatMap((part) => (part.type === "text" ? [part.text] : [])))
    .join("\n");
}

function formatExcerpts(chunks: DocumentChunkMatch[]): string {
  if (chunks.length === 0) return "Document excerpts: none. The user has no documents yet.";
  const excerpts = chunks.map((chunk, index) => `Excerpt ${index + 1} (page ${chunk.pageNumber}):\n${chunk.content}`);
  return `Document excerpts:\n\n${excerpts.join("\n\n")}`;
}

function handleError(error: unknown): string {
  console.error(error);
  return "The answer could not be generated.";
}
