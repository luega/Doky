export type DocumentErrorCode = "not_pdf" | "unreadable" | "no_text" | "already_uploaded";

export class DocumentError extends Error {
  constructor(
    readonly code: DocumentErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DocumentError";
  }
}
