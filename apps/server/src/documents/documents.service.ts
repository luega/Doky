import { createHash, randomUUID } from "node:crypto";
import type { Kysely } from "kysely";
import type { DocumentReference } from "fhir/r4.js";
import type { CurrentMember } from "../auth/current-member.js";
import type { DB } from "../db/index.js";
import { createBinary } from "../fhir/binary/binary.repository.js";
import { findDocumentReferenceByHash } from "../fhir/document-reference/document-reference.repository.js";
import { createResource } from "../fhir/fhir.repository.js";
import {
  createSingletonSource,
  findSingletonSourceByKind,
  type SingletonSourceKind,
  type Source,
} from "../sources/sources.repository.js";
import { DocumentError } from "./documents.errors.js";
import { extractPdfText, hasPdfSignature } from "../lib/pdf.js";

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const MIN_TEXT_CHARACTERS = 50;
const MAX_TITLE_LENGTH = 200;
const SOURCE_KIND = "document_upload" satisfies SingletonSourceKind;
const SOURCE_NAME = "Uploaded documents";

export async function uploadDocument(
  db: Kysely<DB>,
  member: CurrentMember,
  file: File,
): Promise<DocumentReference & { id: string }> {
  const bytes = Buffer.from(await file.arrayBuffer());

  if (!hasPdfSignature(bytes)) {
    throw new DocumentError("not_pdf", "The file is not a PDF.");
  }
  await assertHasText(bytes);

  const hash = createHash("sha1").update(bytes).digest("base64");
  const duplicate = await findDocumentReferenceByHash(db, member.id, hash);
  if (duplicate) {
    const message = duplicate.description
      ? `This document is already uploaded: "${duplicate.description}".`
      : "This document is already uploaded.";
    throw new DocumentError("already_uploaded", message);
  }

  const binaryId = randomUUID();
  const title = titleFromFileName(file.name);
  const documentReference: DocumentReference = {
    resourceType: "DocumentReference",
    status: "current",
    subject: { reference: `Patient/${member.id}` },
    date: new Date().toISOString(),
    description: title,
    content: [
      {
        attachment: {
          contentType: "application/pdf",
          url: `Binary/${binaryId}`,
          size: bytes.length,
          hash,
          title: file.name,
        },
      },
    ],
  };

  return db.transaction().execute(async (trx) => {
    const source = await getOrCreateDocumentUploadSource(trx, member.id);
    const newResource = await createResource(trx, member.id, source.id, documentReference);
    await createBinary(trx, {
      id: binaryId,
      memberId: member.id,
      fhirResourceId: newResource.id,
      contentType: "application/pdf",
      data: bytes,
    });
    return newResource;
  });
}

async function getOrCreateDocumentUploadSource(trx: Kysely<DB>, memberId: string): Promise<Source> {
  const source =
    (await findSingletonSourceByKind(trx, memberId, SOURCE_KIND)) ??
    (await createSingletonSource(trx, memberId, SOURCE_KIND, SOURCE_NAME)) ??
    (await findSingletonSourceByKind(trx, memberId, SOURCE_KIND));
  if (!source) throw new Error("The document upload source could not be found or created.");
  return source;
}

async function assertHasText(bytes: Buffer): Promise<void> {
  let text: string;
  try {
    text = await extractPdfText(bytes);
  } catch {
    throw new DocumentError("unreadable", "The PDF cannot be read.");
  }

  if (text.replace(/\s/g, "").length < MIN_TEXT_CHARACTERS) {
    throw new DocumentError("no_text", "Scanned documents are not supported yet: the PDF has no text.");
  }
}

function titleFromFileName(fileName: string): string {
  const title = fileName.replace(/\.pdf$/i, "").trim().slice(0, MAX_TITLE_LENGTH);
  return title || "Untitled document";
}
