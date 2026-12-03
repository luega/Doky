import type { Kysely } from "kysely";
import type { DB } from "../db/index.js";
import { splitText } from "../lib/text-splitter.js";
import { embedTexts } from "./embeddings.js";
import { findSimilarDocumentChunks, type DocumentChunkMatch } from "./rag.repository.js";

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 150;
const HEADER_LENGTH = 300;
const PAGE_SEPARATOR = "\n\n";
const HEADER_SEPARATOR = "\n---\n";

export interface DocumentInfo {
  title: string;
  uploadedAt: Date;
}

export interface EmbeddedChunk {
  chunkIndex: number;
  pageNumber: number;
  content: string;
  embedding: number[];
}

export async function buildDocumentChunks(pages: string[], document: DocumentInfo): Promise<EmbeddedChunk[]> {
  const text = pages.join(PAGE_SEPARATOR);
  const header = contextHeader(text, document);
  const textChunks = splitText(text, { chunkSize: CHUNK_SIZE, overlap: CHUNK_OVERLAP });

  const pageStarts = pageStartOffsets(pages);
  const contents = textChunks.map((textChunk) => `${header}${HEADER_SEPARATOR}${textChunk.text}`);
  const embeddings = await embedTexts(contents);

  return textChunks.map((textChunk, index) => ({
    chunkIndex: index,
    pageNumber: pageAt(pageStarts, textChunk.start),
    content: contents[index],
    embedding: embeddings[index],
  }));
}

export async function searchDocumentChunks(
  db: Kysely<DB>,
  memberId: string,
  query: string,
  limit: number,
): Promise<DocumentChunkMatch[]> {
  const [embedding] = await embedTexts([query]);
  return findSimilarDocumentChunks(db, memberId, embedding, limit);
}

function contextHeader(text: string, { title, uploadedAt }: DocumentInfo): string {
  return `Document: ${title} (uploaded ${formatIsoDate(uploadedAt)})\nDocument header: ${documentStart(text)}`;
}

function formatIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function documentStart(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= HEADER_LENGTH) return flat;
  const cut = flat.slice(0, HEADER_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > 0 ? cut.slice(0, lastSpace) : cut}...`;
}

function pageStartOffsets(pages: string[]): number[] {
  const starts: number[] = [];
  let offset = 0;
  for (const page of pages) {
    starts.push(offset);
    offset += page.length + PAGE_SEPARATOR.length;
  }
  return starts;
}

function pageAt(pageStarts: number[], offset: number): number {
  let page = 0;
  while (page + 1 < pageStarts.length && pageStarts[page + 1] <= offset) page++;
  return page + 1;
}
