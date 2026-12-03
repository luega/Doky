import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { InputGroupButton } from "@/components/ui";
import { trpc } from "@/lib/trpc/trpc";

const DONE_VISIBLE_MS = 4000;

export interface DocumentUpload {
  id: string;
  fileName: string;
  status: "uploading" | "done" | "error";
  error?: string;
}

export function useDocumentUploads() {
  const [uploads, setUploads] = useState<DocumentUpload[]>([]);
  const { mutateAsync } = useMutation(trpc.documents.upload.mutationOptions());

  function update(id: string, change: Partial<DocumentUpload>) {
    setUploads((current) =>
      current.map((upload) => (upload.id === id ? { ...upload, ...change } : upload)),
    );
  }

  function dismiss(id: string) {
    setUploads((current) => current.filter((upload) => upload.id !== id));
  }

  async function uploadFile(file: File) {
    const id = crypto.randomUUID();
    setUploads((current) => [...current, { id, fileName: file.name, status: "uploading" }]);

    const formData = new FormData();
    formData.append("file", file);
    try {
      await mutateAsync(formData);
      update(id, { status: "done" });
      setTimeout(() => dismiss(id), DONE_VISIBLE_MS);
    } catch (error) {
      update(id, {
        status: "error",
        error: error instanceof Error ? error.message : "The upload failed.",
      });
    }
  }

  function uploadFiles(files: Iterable<File>) {
    for (const file of files) void uploadFile(file);
  }

  return { uploads, uploadFiles, dismiss };
}

export function DocumentUploadList({
  uploads,
  onDismiss,
}: {
  uploads: DocumentUpload[];
  onDismiss: (id: string) => void;
}) {
  if (uploads.length === 0) return null;

  return (
    <ul aria-label="Uploads" className="mb-3 flex flex-col gap-1 text-sm">
      {uploads.map((upload) => (
        <li key={upload.id} className="flex items-center gap-2">
          <span className="truncate font-medium">{upload.fileName}</span>
          {upload.status === "uploading" && (
            <span className="text-muted-foreground">Processing…</span>
          )}
          {upload.status === "done" && <span className="text-emerald-700">Uploaded</span>}
          {upload.status === "error" && (
            <>
              <span role="alert" className="text-destructive">
                {upload.error}
              </span>
              <InputGroupButton
                size="icon-xs"
                aria-label={`Dismiss ${upload.fileName}`}
                onClick={() => onDismiss(upload.id)}
              >
                ×
              </InputGroupButton>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

export function UploadButton({ onFiles }: { onFiles: (files: File[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        multiple
        hidden
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      <InputGroupButton
        size="icon-xs"
        aria-label="Upload PDF documents"
        onClick={() => inputRef.current?.click()}
      >
        📎
      </InputGroupButton>
    </>
  );
}
